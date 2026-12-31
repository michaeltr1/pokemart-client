let profileService;

class ProfileService
{
    getAuthHeaders()
    {
        if (typeof cartService !== "undefined" && cartService && typeof cartService.getAuthHeaders === "function")
        {
            return cartService.getAuthHeaders();
        }
        if (typeof userService !== "undefined" && userService && userService.currentUser && userService.currentUser.token)
        {
            return { Authorization: `Bearer ${userService.currentUser.token}` };
        }
        return {};
    }

    getCurrentUsername()
    {
        if (typeof userService !== "undefined" && userService && typeof userService.getUserName === "function")
        {
            const name = userService.getUserName();
            if (name) return name;
        }
        try
        {
            const stored = localStorage.getItem("user");
            if (stored)
            {
                const parsed = JSON.parse(stored);
                return (parsed && parsed.username) || "";
            }
        }
        catch (e)
        {
            return "";
        }
        return "";
    }

    loadProfile()
    {
        const url = `${config.baseUrl}/profile`;
        const headers = this.getAuthHeaders();

        axios.get(url, { headers })
             .then(response => {
                 const raw = response.data || {};
                 const profileData = {
                     firstName: raw.firstName || "",
                     lastName: raw.lastName || "",
                     phone: raw.phone || "",
                     email: raw.email || "",
                     address: raw.address || "",
                     city: raw.city || "",
                     state: raw.state || "",
                     zip: raw.zip || ""
                 };

                 templateBuilder.build("profile", profileData, "main", () => {
                     if (typeof avatarService !== "undefined" && avatarService)
                     {
                         avatarService.applyAvatarToDOM();
                     }
                     this.loadOrderHistory(profileData);
                 });
             })
             .catch(error => {
                 const data = {
                     error: "Load profile failed."
                 };

                 templateBuilder.append("error", data, "errors");
             });
    }

    updateProfile(profile)
    {
        const url = `${config.baseUrl}/profile`;
        const headers = this.getAuthHeaders();

        axios.put(url, profile, { headers })
             .then(() => {
                 const data = {
                     message: "The profile has been updated."
                 };

                 templateBuilder.append("message", data, "errors");
             })
             .catch(error => {
                 const data = {
                     error: "Save profile failed."
                 };

                 templateBuilder.append("error", data, "errors");
             });
    }

    getLocalOrders()
    {
        const username = this.getCurrentUsername();
        if (!username) return [];

        try
        {
            const raw = localStorage.getItem(`pokemart_orders_${username}`);
            if (!raw) return [];
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
        }
        catch (e)
        {
            return [];
        }
    }

    mergeOrders(backendOrders, localOrders, profileData)
    {
        const byId = new Map();
        const anonymous = [];

        const normalizeOrder = (order) => {
            const id = order.orderId ?? order.id ?? null;
            const rawItems = Array.isArray(order.items) ? order.items : (Array.isArray(order.lineItems) ? order.lineItems : []);
            const items = rawItems.map(item => ({
                name: (item.product && item.product.name) || item.name || item.productName || "PokéMart Item",
                price: Number((item.product && item.product.price) ?? item.salesPrice ?? item.price ?? 0),
                quantity: Number(item.quantity || 1),
                imageUrl: (item.product && item.product.imageUrl) || item.imageUrl || "no-image.jpg"
            }));

            const itemsSum = items.reduce((sum, i) => sum + (i.price * i.quantity), 0);
            const shippingAmount = Number(order.shippingAmount || 0);
            const rawTotal = order.total ?? order.totalAmount;
            const total = rawTotal !== undefined && rawTotal !== null ? Number(rawTotal) : (itemsSum + shippingAmount);

            return {
                orderId: id,
                date: order.date || order.orderDate || new Date().toISOString(),
                address: order.address || (profileData && profileData.address) || "",
                city: order.city || (profileData && profileData.city) || "",
                state: order.state || (profileData && profileData.state) || "",
                zip: order.zip || (profileData && profileData.zip) || "",
                shippingMethod: order.shippingMethod || "",
                shippingAmount: shippingAmount,
                total: total,
                items: items
            };
        };

        (Array.isArray(backendOrders) ? backendOrders : []).forEach(order => {
            const norm = normalizeOrder(order);
            if (norm.orderId !== null) byId.set(String(norm.orderId), norm);
            else anonymous.push(norm);
        });

        (Array.isArray(localOrders) ? localOrders : []).forEach(order => {
            const norm = normalizeOrder(order);
            if (norm.orderId !== null)
            {
                const key = String(norm.orderId);
                if (byId.has(key))
                {
                    const existing = byId.get(key);
                    byId.set(key, {
                        ...existing,
                        items: existing.items.length > 0 ? existing.items : norm.items,
                        shippingMethod: existing.shippingMethod || norm.shippingMethod,
                        shippingAmount: norm.shippingAmount !== undefined ? norm.shippingAmount : existing.shippingAmount,
                        total: norm.total > 0 ? norm.total : existing.total,
                        address: existing.address || norm.address,
                        city: existing.city || norm.city,
                        state: existing.state || norm.state,
                        zip: existing.zip || norm.zip
                    });
                }
                else
                {
                    byId.set(key, norm);
                }
            }
            else
            {
                anonymous.push(norm);
            }
        });

        return [...byId.values(), ...anonymous].sort((a, b) => {
            const timeA = Date.parse(a.date) || 0;
            const timeB = Date.parse(b.date) || 0;
            if (timeB !== timeA) return timeB - timeA;
            return Number(b.orderId || 0) - Number(a.orderId || 0);
        });
    }

    loadOrderHistory(profileData)
    {
        const localOrders = this.getLocalOrders();
        const url = `${config.baseUrl}/orders`;
        const headers = this.getAuthHeaders();

        axios.get(url, { headers })
             .then(response => {
                 const backendOrders = Array.isArray(response.data) ? response.data : [];
                 const merged = this.mergeOrders(backendOrders, localOrders, profileData);
                 this.renderOrderHistory(merged);
             })
             .catch(() => {
                 // Silently fall back to localStorage if backend only exposes POST /orders
                 const merged = this.mergeOrders([], localOrders, profileData);
                 this.renderOrderHistory(merged);
             });
    }

    formatOrderDate(dateStr)
    {
        try
        {
            const parsed = new Date(dateStr);
            if (!isNaN(parsed.getTime()))
            {
                return parsed.toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit"
                });
            }
        }
        catch (e)
        {
            // fall through
        }
        return dateStr || "";
    }

    renderOrderHistory(orders)
    {
        const container = document.getElementById("order-history-list");
        const countBadge = document.getElementById("order-history-count");
        if (!container) return;

        if (countBadge)
        {
            countBadge.innerText = `${orders.length} ${orders.length === 1 ? "Order" : "Orders"}`;
        }

        container.innerHTML = "";

        if (!orders || orders.length === 0)
        {
            const emptyCard = document.createElement("div");
            emptyCard.className = "empty-cart-box order-empty-state";

            const msg = document.createElement("p");
            msg.innerText = "No orders yet — add some gear to your bag and check out!";
            emptyCard.appendChild(msg);

            const homeBtn = document.createElement("button");
            homeBtn.type = "button";
            homeBtn.className = "btn cta-pill btn-poke-red";
            homeBtn.style.maxWidth = "210px";
            homeBtn.innerText = "Explore Storefront";
            homeBtn.addEventListener("click", () => loadHome());
            emptyCard.appendChild(homeBtn);

            container.appendChild(emptyCard);
            return;
        }

        orders.forEach(order => {
            const card = document.createElement("div");
            card.className = "order-history-card";

            const topRow = document.createElement("div");
            topRow.className = "order-card-top";

            const leftInfo = document.createElement("div");
            const orderTitle = document.createElement("h4");
            orderTitle.className = "order-card-id";
            orderTitle.innerText = order.orderId !== null && order.orderId !== undefined
                ? `Order #${order.orderId}`
                : "PokéMart Order";
            leftInfo.appendChild(orderTitle);

            const dateSpan = document.createElement("span");
            dateSpan.className = "order-card-date";
            dateSpan.innerText = this.formatOrderDate(order.date);
            leftInfo.appendChild(dateSpan);

            const totalBadge = document.createElement("div");
            totalBadge.className = "order-card-total";
            totalBadge.innerText = `$${Number(order.total || 0).toFixed(2)}`;

            topRow.appendChild(leftInfo);
            topRow.appendChild(totalBadge);
            card.appendChild(topRow);

            const addressParts = [order.address, order.city, order.state, order.zip].filter(Boolean);
            if (addressParts.length > 0)
            {
                const addrDiv = document.createElement("div");
                addrDiv.className = "order-card-address";
                addrDiv.innerHTML = `<i class="fa-solid fa-location-dot"></i> `;
                const addrText = document.createElement("span");
                addrText.innerText = addressParts.join(", ");
                addrDiv.appendChild(addrText);
                card.appendChild(addrDiv);
            }

            if (order.items && order.items.length > 0)
            {
                const itemsList = document.createElement("div");
                itemsList.className = "order-items-list";

                order.items.forEach(item => {
                    const row = document.createElement("div");
                    row.className = "order-item-row";

                    const thumb = document.createElement("img");
                    thumb.className = "order-item-thumb";
                    const resolved = (typeof productService !== "undefined" && productService && productService.resolveImageSrc)
                        ? productService.resolveImageSrc(item.imageUrl)
                        : `./images/products/${item.imageUrl}`;
                    const fallback = (typeof productService !== "undefined" && productService && productService.resolveFallbackImageSrc)
                        ? productService.resolveFallbackImageSrc(item.imageUrl)
                        : "./images/products/no-image.svg";
                    thumb.src = resolved;
                    thumb.alt = item.name;
                    thumb.onerror = () => {
                        thumb.onerror = null;
                        thumb.src = fallback;
                    };

                    const meta = document.createElement("div");
                    meta.className = "order-item-meta";
                    const itemName = document.createElement("div");
                    itemName.className = "order-item-name";
                    itemName.innerText = item.name;
                    const itemQty = document.createElement("div");
                    itemQty.className = "order-item-qty";
                    itemQty.innerText = `Qty: ${item.quantity} × $${Number(item.price || 0).toFixed(2)}`;
                    meta.appendChild(itemName);
                    meta.appendChild(itemQty);

                    const lineTotal = document.createElement("div");
                    lineTotal.className = "order-item-subtotal";
                    lineTotal.innerText = `$${(Number(item.price || 0) * Number(item.quantity || 1)).toFixed(2)}`;

                    row.appendChild(thumb);
                    row.appendChild(meta);
                    row.appendChild(lineTotal);
                    itemsList.appendChild(row);
                });

                card.appendChild(itemsList);
            }

            if (order.shippingMethod || order.shippingAmount > 0)
            {
                const shipDiv = document.createElement("div");
                shipDiv.className = "order-shipping-note";
                const feeText = Number(order.shippingAmount || 0) === 0
                    ? "FREE"
                    : `$${Number(order.shippingAmount).toFixed(2)}`;
                shipDiv.innerText = order.shippingMethod
                    ? `Delivery: ${order.shippingMethod} (${feeText})`
                    : `Includes $${Number(order.shippingAmount).toFixed(2)} shipping`;
                card.appendChild(shipDiv);
            }

            container.appendChild(card);
        });
    }
}

document.addEventListener("DOMContentLoaded", () => {
    profileService = new ProfileService();
});
