let cartService;

class ShoppingCartService {

    cart = {
        items: [],
        total: 0
    };

    lastOrderConfirmation = null;

    getAuthToken()
    {
        if (typeof userService !== "undefined" && userService && userService.currentUser && userService.currentUser.token)
        {
            return userService.currentUser.token;
        }

        try
        {
            const stored = localStorage.getItem("user");
            if (stored)
            {
                const parsed = JSON.parse(stored);
                if (parsed && parsed.token)
                {
                    return parsed.token;
                }
            }
        }
        catch (e)
        {
            console.error("Failed to read stored user token:", e);
        }

        return null;
    }

    getAuthHeaders()
    {
        const token = this.getAuthToken();
        if (token)
        {
            const authValue = `Bearer ${token}`;
            if (axios && axios.defaults && axios.defaults.headers && axios.defaults.headers.common)
            {
                axios.defaults.headers.common["Authorization"] = authValue;
            }
            return { Authorization: authValue };
        }
        return {};
    }

    addToCart(productId)
    {
        const url = `${config.baseUrl}/cart/products/${productId}`;
        const headers = this.getAuthHeaders();

        axios.post(url, {}, { headers })
            .then(response => {
                this.lastOrderConfirmation = null;
                this.setCart(response.data);
                this.updateCartDisplay();
            })
            .catch(error => {
                console.error("Add to cart failed:", error.response?.status, error.response?.data, error);
                const data = {
                    error: "Add to cart failed."
                };

                templateBuilder.append("error", data, "errors");
            });
    }

    setCart(data)
    {
        this.cart = {
            items: [],
            total: 0
        };

        if (!data)
        {
            return;
        }

        this.cart.total = Number(data.total || 0);

        if (data.items)
        {
            for (const [key, value] of Object.entries(data.items)) {
                this.cart.items.push(value);
            }
        }
    }

    loadCart()
    {
        const url = `${config.baseUrl}/cart`;
        const headers = this.getAuthHeaders();

        axios.get(url, { headers })
            .then(response => {
                this.setCart(response.data);
                this.updateCartDisplay();
            })
            .catch(error => {
                console.error("Load cart failed:", error.response?.status, error.response?.data, error);
                const data = {
                    error: "Load cart failed."
                };

                templateBuilder.append("error", data, "errors");
            });
    }

    loadCartPage()
    {
        const main = document.getElementById("main");
        if (!main) return;
        main.innerHTML = "";

        const sidebar = document.createElement("div");
        sidebar.className = "filter-box cart-sidebar";
        sidebar.innerHTML = `
            <div class="filter-header">
                <span class="backpack-badge" aria-hidden="true">
                    <svg viewBox="0 0 36 36" width="28" height="28">
                        <path d="M13 10 V7 C13 5 23 5 23 7 V10" fill="none" stroke="#991b1b" stroke-width="2.5" stroke-linecap="round"/>
                        <rect x="7" y="10" width="22" height="21" rx="6" fill="#ef4444" stroke="#991b1b" stroke-width="2"/>
                        <rect x="11" y="19" width="14" height="8" rx="3" fill="#fca5a5" stroke="#991b1b" stroke-width="1.6"/>
                        <line x1="11" y1="15" x2="25" y2="15" stroke="#fef08a" stroke-width="2.2" stroke-linecap="round"/>
                        <circle cx="18" cy="15" r="2" fill="#facc15" stroke="#991b1b" stroke-width="1.2"/>
                    </svg>
                </span>
                <div>
                    <h3>Trainer Bag</h3>
                    <span class="filter-subtitle">Ready for checkout</span>
                </div>
            </div>
            <p class="cart-sidebar-note">Double-check your items and Trainer Profile shipping details before placing your PokéMart order!</p>
        `;
        main.appendChild(sidebar);

        const contentDiv = document.createElement("div");
        contentDiv.id = "content";
        contentDiv.classList.add("content-form");

        const cartHeader = document.createElement("div");
        cartHeader.classList.add("cart-header");

        const h1 = document.createElement("h1");
        h1.innerText = "Cart";
        cartHeader.appendChild(h1);

        const buttonDiv = document.createElement("div");
        buttonDiv.classList.add("d-flex", "gap-2");

        const clearButton = document.createElement("button");
        clearButton.type = "button";
        clearButton.classList.add("btn", "btn-danger");
        clearButton.innerText = "Clear";
        clearButton.addEventListener("click", () => this.clearCart());
        buttonDiv.appendChild(clearButton);

        if (this.cart.items.length > 0)
        {
            const checkoutButton = document.createElement("button");
            checkoutButton.type = "button";
            checkoutButton.id = "checkout-btn";
            checkoutButton.classList.add("btn", "btn-success");
            checkoutButton.innerText = "Checkout";
            checkoutButton.addEventListener("click", () => this.checkout());
            buttonDiv.appendChild(checkoutButton);
        }

        cartHeader.appendChild(buttonDiv);
        contentDiv.appendChild(cartHeader);

        if (this.lastOrderConfirmation)
        {
            const confirmationBanner = document.createElement("div");
            confirmationBanner.classList.add("order-confirmation-banner");
            confirmationBanner.setAttribute("role", "status");
            confirmationBanner.innerHTML = `<i class="fa-solid fa-circle-check"></i> <span>${this.lastOrderConfirmation}</span>`;
            contentDiv.appendChild(confirmationBanner);
        }

        const totalDiv = document.createElement("h3");
        totalDiv.classList.add("cart-total");
        totalDiv.innerText = `Total: $${Number(this.cart.total || 0).toFixed(2)}`;
        contentDiv.appendChild(totalDiv);

        main.appendChild(contentDiv);

        if (this.cart.items.length === 0)
        {
            const emptyBox = document.createElement("div");
            emptyBox.classList.add("empty-cart-box");

            const emptyMsg = document.createElement("p");
            emptyMsg.innerText = "Your cart is currently empty. Add some games or gear from the PokéMart to get started!";
            emptyBox.appendChild(emptyMsg);

            const shopBtn = document.createElement("button");
            shopBtn.type = "button";
            shopBtn.classList.add("btn", "cta-pill", "btn-great-blue");
            shopBtn.style.maxWidth = "220px";
            shopBtn.innerText = "Browse Storefront";
            shopBtn.addEventListener("click", () => {
                this.lastOrderConfirmation = null;
                loadHome();
            });
            emptyBox.appendChild(shopBtn);

            contentDiv.appendChild(emptyBox);
            return;
        }

        this.cart.items.forEach(item => {
            this.buildItem(item, contentDiv);
        });
    }

    buildItem(item, parent)
    {
        const outerDiv = document.createElement("div");
        outerDiv.classList.add("cart-item");

        const titleDiv = document.createElement("div");
        outerDiv.appendChild(titleDiv);
        const h4 = document.createElement("h4");
        h4.innerText = item.product.name;
        titleDiv.appendChild(h4);

        const photoDiv = document.createElement("div");
        photoDiv.classList.add("photo");

        const img = document.createElement("img");
        const resolvedSrc = (typeof productService !== "undefined" && productService && productService.resolveImageSrc)
            ? productService.resolveImageSrc(item.product.imageUrl)
            : `./images/products/${item.product.imageUrl}`;
        const fallbackSrc = (typeof productService !== "undefined" && productService && productService.resolveFallbackImageSrc)
            ? productService.resolveFallbackImageSrc(item.product.imageUrl)
            : "./images/products/no-image.svg";

        img.src = resolvedSrc;
        img.alt = item.product.name;
        img.onerror = () => {
            img.onerror = null;
            img.src = fallbackSrc;
        };
        img.addEventListener("click", () => {
            showImageDetailForm(item.product.name, img.src);
        });
        photoDiv.appendChild(img);

        const priceH4 = document.createElement("h4");
        priceH4.classList.add("price");
        priceH4.innerText = `$${Number(item.product.price || 0).toFixed(2)}`;
        photoDiv.appendChild(priceH4);
        outerDiv.appendChild(photoDiv);

        const descriptionDiv = document.createElement("div");
        descriptionDiv.innerText = item.product.description;
        outerDiv.appendChild(descriptionDiv);

        const quantityDiv = document.createElement("div");
        quantityDiv.innerText = `Quantity: ${item.quantity}`;
        outerDiv.appendChild(quantityDiv);

        parent.appendChild(outerDiv);
    }

    clearCart()
    {
        const url = `${config.baseUrl}/cart`;
        const headers = this.getAuthHeaders();

        axios.delete(url, { headers })
             .then(response => {
                 this.lastOrderConfirmation = null;
                 this.cart = {
                     items: [],
                     total: 0
                 };

                 if (response.data && response.data.items)
                 {
                     this.cart.total = Number(response.data.total || 0);

                     for (const [key, value] of Object.entries(response.data.items)) {
                         this.cart.items.push(value);
                     }
                 }

                 this.updateCartDisplay();
                 this.loadCartPage();
             })
             .catch(error => {
                 console.error("Empty cart failed:", error.response?.status, error.response?.data, error);
                 const data = {
                     error: "Empty cart failed."
                 };

                 templateBuilder.append("error", data, "errors");
             });
    }

    getOrderHistoryStorageKey()
    {
        let username = "";
        if (typeof userService !== "undefined" && userService && typeof userService.getUserName === "function")
        {
            username = userService.getUserName();
        }
        if (!username)
        {
            try
            {
                const stored = localStorage.getItem("user");
                if (stored)
                {
                    const parsed = JSON.parse(stored);
                    username = (parsed && parsed.username) || "";
                }
            }
            catch (e)
            {
                username = "";
            }
        }
        return username ? `pokemart_orders_${username}` : null;
    }

    saveOrderToHistory(orderResponse, cartSnapshot)
    {
        const storageKey = this.getOrderHistoryStorageKey();
        if (!storageKey) return;

        try
        {
            const items = (cartSnapshot && cartSnapshot.items ? cartSnapshot.items : []).map(item => ({
                productId: item.product ? item.product.productId : item.productId,
                name: item.product ? item.product.name : (item.name || "PokéMart Item"),
                price: Number(item.product ? item.product.price : (item.price || 0)),
                quantity: Number(item.quantity || 1),
                imageUrl: item.product ? item.product.imageUrl : (item.imageUrl || "no-image.jpg")
            }));

            const orderId = orderResponse ? (orderResponse.orderId ?? orderResponse.id ?? null) : null;
            const rawTotal = orderResponse && (orderResponse.total ?? orderResponse.totalAmount);
            const shippingAmount = Number((orderResponse && orderResponse.shippingAmount) || 0);
            const computedItemsTotal = items.reduce((sum, i) => sum + (i.price * i.quantity), 0);
            const total = rawTotal !== undefined && rawTotal !== null
                ? Number(rawTotal)
                : Number((cartSnapshot && cartSnapshot.total) || computedItemsTotal);

            const orderRecord = {
                orderId: orderId,
                date: (orderResponse && orderResponse.date) ? orderResponse.date : new Date().toISOString(),
                address: (orderResponse && orderResponse.address) || "",
                city: (orderResponse && orderResponse.city) || "",
                state: (orderResponse && orderResponse.state) || "",
                zip: (orderResponse && orderResponse.zip) || "",
                shippingAmount: shippingAmount,
                total: total,
                items: items
            };

            const existingRaw = localStorage.getItem(storageKey);
            const existing = existingRaw ? JSON.parse(existingRaw) : [];
            const list = Array.isArray(existing) ? existing : [];

            const filtered = orderId !== null
                ? list.filter(o => o && o.orderId !== orderId)
                : list;

            filtered.unshift(orderRecord);
            localStorage.setItem(storageKey, JSON.stringify(filtered));
        }
        catch (e)
        {
            console.error("Failed to save order history:", e);
        }
    }

    checkout()
    {
        const headers = this.getAuthHeaders();
        if (!headers.Authorization)
        {
            templateBuilder.append("error", { error: "Please log in before checking out." }, "errors");
            return;
        }

        if (!this.cart.items || this.cart.items.length === 0)
        {
            templateBuilder.append("error", { error: "Your cart is empty. Add items before checking out." }, "errors");
            return;
        }

        const cartSnapshot = {
            items: [...this.cart.items],
            total: Number(this.cart.total || 0)
        };

        const url = `${config.baseUrl}/orders`;

        axios.post(url, null, { headers })
             .then(response => {
                 this.saveOrderToHistory(response.data, cartSnapshot);

                 const orderId = response.data && (response.data.orderId ?? response.data.id);
                 const confirmationMessage = (orderId !== undefined && orderId !== null)
                     ? `Order #${orderId} placed successfully!`
                     : "Order placed successfully!";

                 this.cart = {
                     items: [],
                     total: 0
                 };
                 this.lastOrderConfirmation = confirmationMessage;

                 this.updateCartDisplay();
                 this.loadCartPage();

                 templateBuilder.append("message", { message: confirmationMessage }, "errors");
             })
             .catch(error => {
                 const status = error.response ? error.response.status : "NETWORK_ERROR";
                 const responseData = error.response ? error.response.data : null;
                 console.error("Checkout failed:", status, responseData, error);

                 let errorMsg = "";
                 if (responseData && typeof responseData === "object" && responseData.message)
                 {
                     errorMsg = responseData.message;
                 }
                 else if (typeof responseData === "string" && responseData.trim().length > 0)
                 {
                     errorMsg = responseData.trim();
                 }
                 else if (status === 401 || status === 403)
                 {
                     errorMsg = "Your session expired. Please log in again before checking out.";
                 }
                 else if (status === 400)
                 {
                     errorMsg = "Checkout failed. Please make sure your cart is not empty and your shipping profile is filled out.";
                 }
                 else
                 {
                     errorMsg = `Checkout failed (status ${status}). Please verify your profile shipping address and try again.`;
                 }

                 templateBuilder.append("error", { error: errorMsg }, "errors");
             });
    }

    updateCartDisplay()
    {
        try {
            const itemCount = this.cart.items.length;
            const cartControl = document.getElementById("cart-items");

            if (cartControl)
            {
                cartControl.innerText = itemCount;
            }
        }
        catch (e) {

        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    cartService = new ShoppingCartService();

    if (userService && userService.isLoggedIn())
    {
        cartService.loadCart();
    }
});
