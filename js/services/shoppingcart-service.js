let cartService;

const SHIPPING_TIERS = [
    {
        id: "standard",
        name: "Standard PokéMart Parcel",
        eta: "3–5 business days",
        cost: 0,
        priceLabel: "FREE",
        icon: "fa-box"
    },
    {
        id: "express",
        name: "Pidgeot Air Express",
        eta: "2 business days",
        cost: 7.99,
        priceLabel: "$7.99",
        icon: "fa-feather-pointed"
    },
    {
        id: "priority",
        name: "Abra Teleport Priority",
        eta: "Next-day delivery",
        cost: 14.99,
        priceLabel: "$14.99",
        icon: "fa-bolt"
    }
];

class ShoppingCartService {

    cart = {
        items: [],
        total: 0
    };

    lastOrderConfirmation = null;
    selectedShippingId = "standard";
    pendingProductId = null;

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

    getSelectedShippingTier()
    {
        return SHIPPING_TIERS.find(t => t.id === this.selectedShippingId) || SHIPPING_TIERS[0];
    }

    resolveSourceButton(eventOrButton)
    {
        if (!eventOrButton) return null;
        if (eventOrButton.currentTarget) return eventOrButton.currentTarget;
        if (eventOrButton.target)
        {
            return typeof eventOrButton.target.closest === "function"
                ? (eventOrButton.target.closest("button") || eventOrButton.target)
                : eventOrButton.target;
        }
        if (eventOrButton.tagName) return eventOrButton;
        return null;
    }

    addToCart(productId, eventOrButton, showConfirmationToast)
    {
        if (typeof userService === "undefined" || !userService || !userService.isLoggedIn())
        {
            this.pendingProductId = productId;
            if (typeof soundService !== "undefined" && soundService)
            {
                soundService.playError();
            }
            if (typeof showRegisterForm === "function")
            {
                showRegisterForm(true);
            }
            return;
        }

        const url = `${config.baseUrl}/cart/products/${productId}`;
        const headers = this.getAuthHeaders();
        const sourceButton = this.resolveSourceButton(eventOrButton);

        if (sourceButton && headers.Authorization && typeof trainerThrow !== "undefined" && trainerThrow)
        {
            trainerThrow.trigger(sourceButton);
        }

        axios.post(url, {}, { headers })
            .then(response => {
                this.lastOrderConfirmation = null;
                this.setCart(response.data);
                this.updateCartDisplay();

                if (showConfirmationToast)
                {
                    if (typeof trainerThrow !== "undefined" && trainerThrow && typeof trainerThrow.triggerCartCatchPop === "function")
                    {
                        trainerThrow.triggerCartCatchPop();
                    }
                    templateBuilder.append("message", {
                        message: "Item added to your PokéMart bag!"
                    }, "errors");
                }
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
        main.classList.remove("landing-mode");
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
            <p class="cart-sidebar-note">Review your items below, then proceed to Checkout to confirm your Trainer Profile address and delivery speed—no payment info needed!</p>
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
            checkoutButton.innerText = "Proceed to Checkout →";
            checkoutButton.addEventListener("click", () => this.loadCheckoutPage());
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
        totalDiv.innerText = `Subtotal: $${Number(this.cart.total || 0).toFixed(2)}`;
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
                if (typeof loadShop === "function") loadShop("all");
                else loadHome();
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

    /* ===== Full No-Payment Checkout Screen ===== */
    checkout()
    {
        this.loadCheckoutPage();
    }

    loadCheckoutPage()
    {
        const headers = this.getAuthHeaders();
        if (!headers.Authorization)
        {
            templateBuilder.append("error", { error: "Please log in before checking out." }, "errors");
            if (typeof showLoginForm === "function") showLoginForm();
            return;
        }

        if (!this.cart.items || this.cart.items.length === 0)
        {
            templateBuilder.append("error", { error: "Your cart is empty. Add items before checking out." }, "errors");
            this.loadCartPage();
            return;
        }

        this.selectedShippingId = "standard";

        const main = document.getElementById("main");
        if (!main) return;
        main.classList.add("landing-mode");
        main.innerHTML = "";

        const wrapper = document.createElement("div");
        wrapper.id = "content";
        wrapper.className = "checkout-page";

        wrapper.innerHTML = `
            <div class="checkout-topbar">
                <button type="button" id="checkout-back-btn" class="checkout-back-btn">&larr; Back to Bag</button>
                <h1 class="checkout-page-title">PokéMart Checkout</h1>
            </div>

            <div class="checkout-grid">
                <!-- Left Column: Shipping Form + Shipping Tier Selector -->
                <div class="checkout-left">
                    <section class="checkout-card" aria-label="Shipping Details">
                        <div class="checkout-card-header">
                            <h2><i class="fa-solid fa-location-dot"></i> Shipping Details</h2>
                            <span id="profile-autofill-chip" class="autofill-chip hidden">&#10003; Autofilled from your Trainer Profile</span>
                        </div>
                        <p class="checkout-helper-text">Any edits made here will automatically sync back to your saved Trainer Profile.</p>

                        <div id="checkout-form-error" class="auth-inline-error hidden" role="alert"></div>

                        <div class="checkout-form-grid">
                            <div class="form-floating">
                                <input type="text" class="form-control" id="chk-firstName" placeholder="First Name" required>
                                <label for="chk-firstName">First Name *</label>
                            </div>
                            <div class="form-floating">
                                <input type="text" class="form-control" id="chk-lastName" placeholder="Last Name" required>
                                <label for="chk-lastName">Last Name *</label>
                            </div>
                            <div class="form-floating">
                                <input type="email" class="form-control" id="chk-email" placeholder="Email">
                                <label for="chk-email">Email</label>
                            </div>
                            <div class="form-floating">
                                <input type="tel" class="form-control" id="chk-phone" placeholder="Phone">
                                <label for="chk-phone">Phone</label>
                            </div>
                            <div class="form-floating checkout-span-2">
                                <input type="text" class="form-control" id="chk-address" placeholder="Street Address" required>
                                <label for="chk-address">Street Address *</label>
                            </div>
                            <div class="form-floating">
                                <input type="text" class="form-control" id="chk-city" placeholder="City" required>
                                <label for="chk-city">City *</label>
                            </div>
                            <div class="checkout-state-zip">
                                <div class="form-floating">
                                    <input type="text" class="form-control" id="chk-state" placeholder="State" required>
                                    <label for="chk-state">State *</label>
                                </div>
                                <div class="form-floating">
                                    <input type="text" class="form-control" id="chk-zip" placeholder="Zip Code" required>
                                    <label for="chk-zip">Zip Code *</label>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section class="checkout-card" aria-label="Shipping Method">
                        <div class="checkout-card-header">
                            <h2><i class="fa-solid fa-truck-fast"></i> Shipping Method</h2>
                        </div>
                        <div id="shipping-tiers-list" class="shipping-tiers-list" role="radiogroup" aria-label="Choose shipping speed"></div>
                    </section>
                </div>

                <!-- Right Column: Sticky Live Order Summary -->
                <aside class="checkout-right">
                    <div class="checkout-card checkout-summary-sticky">
                        <div class="checkout-card-header">
                            <h2>Order Summary</h2>
                            <span class="catalog-count">${this.cart.items.length} ${this.cart.items.length === 1 ? "Item" : "Items"}</span>
                        </div>

                        <div id="checkout-summary-items" class="checkout-summary-items"></div>

                        <div class="checkout-totals-box">
                            <div class="summary-line">
                                <span>Subtotal</span>
                                <strong id="checkout-subtotal">$0.00</strong>
                            </div>
                            <div class="summary-line">
                                <span id="checkout-shipping-label">Shipping (Standard PokéMart Parcel)</span>
                                <strong id="checkout-shipping-cost" class="shipping-free-text">FREE</strong>
                            </div>
                            <div class="summary-line summary-grand-total">
                                <span>Order Total</span>
                                <strong id="checkout-grand-total">$0.00</strong>
                            </div>
                        </div>

                        <div class="direct-checkout-badge">
                            &#9889; Trainer Account Direct Checkout &mdash; No Payment Info Required
                        </div>

                        <button type="button" id="place-order-btn" class="btn cta-pill btn-poke-red checkout-place-btn">
                            Place Order &#10003;
                        </button>
                    </div>
                </aside>
            </div>
        `;

        main.appendChild(wrapper);

        document.getElementById("checkout-back-btn").addEventListener("click", () => this.loadCartPage());
        document.getElementById("place-order-btn").addEventListener("click", () => this.submitCheckoutOrder());

        this.renderShippingTiers();
        this.renderCheckoutSummary();
        this.autofillCheckoutProfile();
    }

    renderShippingTiers()
    {
        const container = document.getElementById("shipping-tiers-list");
        if (!container) return;
        container.innerHTML = "";

        SHIPPING_TIERS.forEach(tier => {
            const label = document.createElement("label");
            label.className = `shipping-tier-card ${tier.id === this.selectedShippingId ? "is-selected" : ""}`;
            label.setAttribute("data-tier-id", tier.id);

            const radio = document.createElement("input");
            radio.type = "radio";
            radio.name = "shippingTier";
            radio.value = tier.id;
            radio.checked = tier.id === this.selectedShippingId;
            radio.addEventListener("change", () => {
                this.selectShippingTier(tier.id);
            });

            const iconWrap = document.createElement("span");
            iconWrap.className = "shipping-tier-icon";
            iconWrap.innerHTML = `<i class="fa-solid ${tier.icon}"></i>`;

            const textWrap = document.createElement("div");
            textWrap.className = "shipping-tier-info";
            const nameEl = document.createElement("div");
            nameEl.className = "shipping-tier-name";
            nameEl.innerText = tier.name;
            const etaEl = document.createElement("div");
            etaEl.className = "shipping-tier-eta";
            etaEl.innerText = tier.eta;
            textWrap.appendChild(nameEl);
            textWrap.appendChild(etaEl);

            const priceEl = document.createElement("span");
            priceEl.className = `shipping-tier-price ${tier.cost === 0 ? "is-free" : ""}`;
            priceEl.innerText = tier.priceLabel;

            label.appendChild(radio);
            label.appendChild(iconWrap);
            label.appendChild(textWrap);
            label.appendChild(priceEl);
            container.appendChild(label);
        });
    }

    selectShippingTier(tierId)
    {
        this.selectedShippingId = tierId || "standard";
        if (typeof soundService !== "undefined" && soundService)
        {
            soundService.playBlip();
        }

        document.querySelectorAll(".shipping-tier-card").forEach(card => {
            const isMatch = card.getAttribute("data-tier-id") === this.selectedShippingId;
            card.classList.toggle("is-selected", isMatch);
            const radio = card.querySelector("input[type='radio']");
            if (radio) radio.checked = isMatch;
        });

        this.updateCheckoutTotals();
    }

    renderCheckoutSummary()
    {
        const list = document.getElementById("checkout-summary-items");
        if (!list) return;
        list.innerHTML = "";

        this.cart.items.forEach(item => {
            const row = document.createElement("div");
            row.className = "order-item-row";

            const thumb = document.createElement("img");
            thumb.className = "order-item-thumb";
            const resolved = (typeof productService !== "undefined" && productService && productService.resolveImageSrc)
                ? productService.resolveImageSrc(item.product.imageUrl)
                : `./images/products/${item.product.imageUrl}`;
            const fallback = (typeof productService !== "undefined" && productService && productService.resolveFallbackImageSrc)
                ? productService.resolveFallbackImageSrc(item.product.imageUrl)
                : "./images/products/no-image.svg";
            thumb.src = resolved;
            thumb.alt = item.product.name;
            thumb.onerror = () => {
                thumb.onerror = null;
                thumb.src = fallback;
            };

            const meta = document.createElement("div");
            meta.className = "order-item-meta";
            const nameEl = document.createElement("div");
            nameEl.className = "order-item-name";
            nameEl.innerText = item.product.name;
            const qtyEl = document.createElement("div");
            qtyEl.className = "order-item-qty";
            qtyEl.innerText = `Qty: ${item.quantity} × $${Number(item.product.price || 0).toFixed(2)}`;
            meta.appendChild(nameEl);
            meta.appendChild(qtyEl);

            const lineTotal = document.createElement("div");
            lineTotal.className = "order-item-subtotal";
            lineTotal.innerText = `$${(Number(item.product.price || 0) * Number(item.quantity || 1)).toFixed(2)}`;

            row.appendChild(thumb);
            row.appendChild(meta);
            row.appendChild(lineTotal);
            list.appendChild(row);
        });

        this.updateCheckoutTotals();
    }

    updateCheckoutTotals()
    {
        const subtotal = Number(this.cart.total || 0);
        const tier = this.getSelectedShippingTier();
        const grandTotal = subtotal + Number(tier.cost || 0);

        const subEl = document.getElementById("checkout-subtotal");
        const shipLabelEl = document.getElementById("checkout-shipping-label");
        const shipCostEl = document.getElementById("checkout-shipping-cost");
        const totalEl = document.getElementById("checkout-grand-total");

        if (subEl) subEl.innerText = `$${subtotal.toFixed(2)}`;
        if (shipLabelEl) shipLabelEl.innerText = `Shipping (${tier.name})`;
        if (shipCostEl)
        {
            shipCostEl.innerText = tier.cost === 0 ? "FREE" : `$${tier.cost.toFixed(2)}`;
            shipCostEl.classList.toggle("shipping-free-text", tier.cost === 0);
        }
        if (totalEl) totalEl.innerText = `$${grandTotal.toFixed(2)}`;
    }

    autofillCheckoutProfile()
    {
        const url = `${config.baseUrl}/profile`;
        const headers = this.getAuthHeaders();

        axios.get(url, { headers })
             .then(response => {
                 const p = response.data || {};
                 const fields = {
                     "chk-firstName": p.firstName || "",
                     "chk-lastName": p.lastName || "",
                     "chk-email": p.email || "",
                     "chk-phone": p.phone || "",
                     "chk-address": p.address || "",
                     "chk-city": p.city || "",
                     "chk-state": p.state || "",
                     "chk-zip": p.zip || ""
                 };

                 let populatedAny = false;
                 Object.entries(fields).forEach(([id, val]) => {
                     const el = document.getElementById(id);
                     if (el && val)
                     {
                         el.value = val;
                         populatedAny = true;
                     }
                 });

                 const chip = document.getElementById("profile-autofill-chip");
                 if (chip && populatedAny)
                 {
                     chip.classList.remove("hidden");
                 }
             })
             .catch(error => {
                 console.error("Profile autofill fetch skipped:", error.response?.status, error);
             });
    }

    readAndValidateCheckoutProfile()
    {
        const errorBox = document.getElementById("checkout-form-error");
        if (errorBox)
        {
            errorBox.textContent = "";
            errorBox.classList.add("hidden");
        }

        const getVal = (id) => {
            const el = document.getElementById(id);
            return el ? el.value.trim() : "";
        };

        const profile = {
            firstName: getVal("chk-firstName"),
            lastName: getVal("chk-lastName"),
            email: getVal("chk-email"),
            phone: getVal("chk-phone"),
            address: getVal("chk-address"),
            city: getVal("chk-city"),
            state: getVal("chk-state"),
            zip: getVal("chk-zip")
        };

        const requiredFields = [
            { id: "chk-firstName", key: "firstName", label: "First Name" },
            { id: "chk-lastName", key: "lastName", label: "Last Name" },
            { id: "chk-address", key: "address", label: "Street Address" },
            { id: "chk-city", key: "city", label: "City" },
            { id: "chk-state", key: "state", label: "State" },
            { id: "chk-zip", key: "zip", label: "Zip Code" }
        ];

        const missingLabels = [];
        let firstInvalidEl = null;

        requiredFields.forEach(field => {
            const el = document.getElementById(field.id);
            const isMissing = !profile[field.key];
            if (el) el.classList.toggle("is-invalid", isMissing);
            if (isMissing)
            {
                missingLabels.push(field.label);
                if (!firstInvalidEl) firstInvalidEl = el;
            }
        });

        if (missingLabels.length > 0)
        {
            if (typeof soundService !== "undefined" && soundService)
            {
                soundService.playError();
            }
            if (errorBox)
            {
                errorBox.textContent = `Please fill in the required shipping fields: ${missingLabels.join(", ")}.`;
                errorBox.classList.remove("hidden");
            }
            if (firstInvalidEl && typeof firstInvalidEl.focus === "function")
            {
                firstInvalidEl.focus();
            }
            return null;
        }

        return profile;
    }

    submitCheckoutOrder()
    {
        const headers = this.getAuthHeaders();
        if (!headers.Authorization)
        {
            templateBuilder.append("error", { error: "Please log in before placing an order." }, "errors");
            return;
        }

        if (!this.cart.items || this.cart.items.length === 0)
        {
            templateBuilder.append("error", { error: "Your cart is empty." }, "errors");
            return;
        }

        const profilePayload = this.readAndValidateCheckoutProfile();
        if (!profilePayload)
        {
            return;
        }

        const placeBtn = document.getElementById("place-order-btn");
        if (placeBtn)
        {
            placeBtn.disabled = true;
            placeBtn.innerText = "Placing Order...";
        }

        const tier = this.getSelectedShippingTier();
        const subtotal = Number(this.cart.total || 0);
        const finalTotal = subtotal + Number(tier.cost || 0);
        const cartSnapshot = {
            items: [...this.cart.items],
            subtotal: subtotal,
            total: finalTotal,
            shippingTier: tier,
            profile: profilePayload
        };

        const profileUrl = `${config.baseUrl}/profile`;
        const ordersUrl = `${config.baseUrl}/orders`;

        axios.put(profileUrl, profilePayload, { headers })
             .then(() => axios.post(ordersUrl, null, { headers }))
             .then(response => {
                 const orderRecord = this.saveOrderToHistory(response.data, cartSnapshot);
                 const orderId = orderRecord && orderRecord.orderId !== null && orderRecord.orderId !== undefined
                     ? orderRecord.orderId
                     : (response.data && (response.data.orderId ?? response.data.id));

                 const confirmationMessage = (orderId !== undefined && orderId !== null)
                     ? `Order #${orderId} placed successfully!`
                     : "Order placed successfully!";

                 this.cart = {
                     items: [],
                     total: 0
                 };
                 this.lastOrderConfirmation = confirmationMessage;
                 this.updateCartDisplay();

                 if (typeof soundService !== "undefined" && soundService)
                 {
                     soundService.playCheckoutJingle();
                 }

                 templateBuilder.append("message", { message: confirmationMessage }, "errors");
                 this.renderOrderConfirmationScreen(orderRecord || {
                     orderId: orderId,
                     date: new Date().toISOString(),
                     ...profilePayload,
                     shippingMethod: tier.name,
                     shippingEta: tier.eta,
                     shippingAmount: tier.cost,
                     subtotal: subtotal,
                     total: finalTotal,
                     items: cartSnapshot.items.map(i => ({
                         name: i.product.name,
                         price: Number(i.product.price || 0),
                         quantity: Number(i.quantity || 1),
                         imageUrl: i.product.imageUrl
                     }))
                 });
             })
             .catch(error => {
                 if (placeBtn)
                 {
                     placeBtn.disabled = false;
                     placeBtn.innerHTML = "Place Order &#10003;";
                 }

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
                     errorMsg = "Your session expired. Please log in again before placing your order.";
                 }
                 else
                 {
                     errorMsg = `Checkout failed (status ${status}). Please double-check your shipping details and try again.`;
                 }

                 const errorBox = document.getElementById("checkout-form-error");
                 if (errorBox)
                 {
                     errorBox.textContent = errorMsg;
                     errorBox.classList.remove("hidden");
                 }
                 templateBuilder.append("error", { error: errorMsg }, "errors");
             });
    }

    renderOrderConfirmationScreen(order)
    {
        const main = document.getElementById("main");
        if (!main) return;
        main.classList.add("landing-mode");
        main.innerHTML = "";

        const screen = document.createElement("div");
        screen.id = "content";
        screen.className = "order-confirmation-screen";

        const orderHeading = order.orderId !== null && order.orderId !== undefined
            ? `Order #${order.orderId} Confirmed!`
            : "Order Confirmed!";

        const addressLine = [order.address, order.city, order.state, order.zip].filter(Boolean).join(", ");
        const recipientLine = [order.firstName, order.lastName].filter(Boolean).join(" ");
        const shipCostLabel = Number(order.shippingAmount || 0) === 0
            ? "FREE"
            : `$${Number(order.shippingAmount).toFixed(2)}`;

        screen.innerHTML = `
            <div class="confirmation-card">
                <div class="confirmation-hero">
                    <span class="confirmation-icon"><i class="fa-solid fa-circle-check"></i></span>
                    <span class="confirmation-pill">&#9889; PokéMart Receipt</span>
                    <h1>${orderHeading}</h1>
                    <p>Thanks for shopping with PokéMart! Your Trainer order is logged and saved in your Profile Order History.</p>
                </div>

                <div class="confirmation-meta-grid">
                    <div class="confirmation-meta-box">
                        <span class="meta-label">Delivery Method</span>
                        <strong id="receipt-shipping-method"></strong>
                        <span id="receipt-shipping-eta" class="meta-sub"></span>
                    </div>
                    <div class="confirmation-meta-box">
                        <span class="meta-label">Shipping To</span>
                        <strong id="receipt-recipient"></strong>
                        <span id="receipt-address" class="meta-sub"></span>
                    </div>
                </div>

                <div id="receipt-items-list" class="order-items-list"></div>

                <div class="checkout-totals-box">
                    <div class="summary-line">
                        <span>Subtotal</span>
                        <strong>$${Number(order.subtotal ?? (order.total - (order.shippingAmount || 0))).toFixed(2)}</strong>
                    </div>
                    <div class="summary-line">
                        <span>Shipping</span>
                        <strong class="${Number(order.shippingAmount || 0) === 0 ? "shipping-free-text" : ""}">${shipCostLabel}</strong>
                    </div>
                    <div class="summary-line summary-grand-total">
                        <span>Total</span>
                        <strong>$${Number(order.total || 0).toFixed(2)}</strong>
                    </div>
                </div>

                <div class="confirmation-actions">
                    <button type="button" id="receipt-history-btn" class="btn cta-pill btn-great-blue confirmation-btn">
                        View Order History
                    </button>
                    <button type="button" id="receipt-continue-btn" class="btn cta-pill btn-poke-red confirmation-btn">
                        Continue Shopping
                    </button>
                </div>
            </div>
        `;

        main.appendChild(screen);

        const methodEl = document.getElementById("receipt-shipping-method");
        if (methodEl) methodEl.innerText = order.shippingMethod || "Standard PokéMart Parcel";
        const etaEl = document.getElementById("receipt-shipping-eta");
        if (etaEl) etaEl.innerText = order.shippingEta || "3–5 business days";
        const recipEl = document.getElementById("receipt-recipient");
        if (recipEl) recipEl.innerText = recipientLine || "PokéMart Trainer";
        const addrEl = document.getElementById("receipt-address");
        if (addrEl) addrEl.innerText = addressLine || "Saved Trainer Profile Address";

        const itemsContainer = document.getElementById("receipt-items-list");
        if (itemsContainer && Array.isArray(order.items))
        {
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
                const nameEl = document.createElement("div");
                nameEl.className = "order-item-name";
                nameEl.innerText = item.name;
                const qtyEl = document.createElement("div");
                qtyEl.className = "order-item-qty";
                qtyEl.innerText = `Qty: ${item.quantity} × $${Number(item.price || 0).toFixed(2)}`;
                meta.appendChild(nameEl);
                meta.appendChild(qtyEl);

                const lineSub = document.createElement("div");
                lineSub.className = "order-item-subtotal";
                lineSub.innerText = `$${(Number(item.price || 0) * Number(item.quantity || 1)).toFixed(2)}`;

                row.appendChild(thumb);
                row.appendChild(meta);
                row.appendChild(lineSub);
                itemsContainer.appendChild(row);
            });
        }

        document.getElementById("receipt-history-btn").addEventListener("click", () => editProfile());
        document.getElementById("receipt-continue-btn").addEventListener("click", () => {
            if (typeof loadShop === "function") loadShop("all");
            else loadHome();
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
            const tier = (cartSnapshot && cartSnapshot.shippingTier) || this.getSelectedShippingTier();
            const prof = (cartSnapshot && cartSnapshot.profile) || {};
            const shippingAmount = Number(tier.cost || 0);
            const computedItemsTotal = items.reduce((sum, i) => sum + (i.price * i.quantity), 0);
            const subtotal = Number((cartSnapshot && cartSnapshot.subtotal !== undefined) ? cartSnapshot.subtotal : computedItemsTotal);
            const total = subtotal + shippingAmount;

            const orderRecord = {
                orderId: orderId,
                date: (orderResponse && orderResponse.date) ? orderResponse.date : new Date().toISOString(),
                firstName: prof.firstName || "",
                lastName: prof.lastName || "",
                address: prof.address || (orderResponse && orderResponse.address) || "",
                city: prof.city || (orderResponse && orderResponse.city) || "",
                state: prof.state || (orderResponse && orderResponse.state) || "",
                zip: prof.zip || (orderResponse && orderResponse.zip) || "",
                shippingMethod: tier.name,
                shippingEta: tier.eta,
                shippingAmount: shippingAmount,
                subtotal: subtotal,
                total: total,
                items: items
            };

            if (storageKey)
            {
                const existingRaw = localStorage.getItem(storageKey);
                const existing = existingRaw ? JSON.parse(existingRaw) : [];
                const list = Array.isArray(existing) ? existing : [];

                const filtered = orderId !== null
                    ? list.filter(o => o && o.orderId !== orderId)
                    : list;

                filtered.unshift(orderRecord);
                localStorage.setItem(storageKey, JSON.stringify(filtered));
            }

            return orderRecord;
        }
        catch (e)
        {
            console.error("Failed to save order history:", e);
            return null;
        }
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
