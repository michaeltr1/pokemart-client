const BOARD_NOTES_STORAGE_KEY = "pokemart_board_notes";
const DEFAULT_BOARD_NOTES = [
    {
        author: "Red_96",
        text: "Picked up the Xbox Wireless Controller + Zelda BOTW—checkout was super quick!",
        time: "2h ago"
    },
    {
        author: "CynthiaGG",
        text: "Don't sleep on the $0.00 Free-to-Play Vault. Apex & CS2 are right at the top when sorted Low to High.",
        time: "5h ago"
    },
    {
        author: "BrockBuilds",
        text: "The 55\" Gaming Desk and RGB Chair combo completely transformed my battle station.",
        time: "1d ago"
    }
];

const MEGA_CLASS_LABELS = {
    all: "All Items",
    "video-games": "Video Games",
    controllers: "Controllers",
    "pc-audio-gear": "PC & Audio Gear",
    "pc-gear": "PC & Audio Gear",
    collectibles: "Collectibles"
};

let activeMegaCategory = "all";

function showLoginForm(preservePending)
{
    if (!preservePending && typeof cartService !== "undefined" && cartService)
    {
        cartService.pendingProductId = null;
    }

    templateBuilder.build('login-form', {}, 'login', () => {
        const hasPending = Boolean(typeof cartService !== "undefined" && cartService && cartService.pendingProductId !== null && cartService.pendingProductId !== undefined);
        const banner = document.getElementById("login-required-banner");
        if (banner)
        {
            banner.classList.toggle("hidden", !hasPending);
        }

        const input = document.getElementById("username");
        if (input) input.focus();
    });
}

function showRegisterForm(fromAddToBag)
{
    if (!fromAddToBag && typeof cartService !== "undefined" && cartService)
    {
        cartService.pendingProductId = null;
    }

    templateBuilder.build('register-form', {}, 'login', () => {
        const hasPending = Boolean(fromAddToBag || (typeof cartService !== "undefined" && cartService && cartService.pendingProductId !== null && cartService.pendingProductId !== undefined));
        const banner = document.getElementById("register-required-banner");
        if (banner)
        {
            banner.classList.toggle("hidden", !hasPending);
        }

        const submitBtn = document.getElementById("register-submit-btn");
        if (submitBtn)
        {
            submitBtn.innerText = hasPending ? "Create Account & Add to Bag" : "Create Account";
        }

        const input = document.getElementById("reg-username");
        if (input) input.focus();
    });
}

function hideModalForm()
{
    templateBuilder.clear('login');
}

function cancelAuthModal()
{
    if (typeof cartService !== "undefined" && cartService)
    {
        cartService.pendingProductId = null;
    }
    hideModalForm();
}

function showRegisterInlineError(message)
{
    if (typeof soundService !== "undefined" && soundService)
    {
        soundService.playError();
    }
    const errEl = document.getElementById("register-error");
    if (errEl)
    {
        errEl.textContent = message;
        errEl.classList.remove("hidden");
    }
    else
    {
        templateBuilder.append("error", { error: message }, "errors");
    }
}

function clearRegisterInlineError()
{
    const errEl = document.getElementById("register-error");
    if (errEl)
    {
        errEl.textContent = "";
        errEl.classList.add("hidden");
    }
}

function registerUser()
{
    clearRegisterInlineError();

    const usernameEl = document.getElementById("reg-username");
    const passwordEl = document.getElementById("reg-password");
    const confirmEl = document.getElementById("reg-confirm-password");

    const username = usernameEl ? usernameEl.value.trim() : "";
    const password = passwordEl ? passwordEl.value : "";
    const confirmPassword = confirmEl ? confirmEl.value : "";

    if (!username)
    {
        showRegisterInlineError("Please enter a username.");
        if (usernameEl) usernameEl.focus();
        return;
    }

    if (!password)
    {
        showRegisterInlineError("Please enter a password.");
        if (passwordEl) passwordEl.focus();
        return;
    }

    if (password !== confirmPassword)
    {
        showRegisterInlineError("Passwords do not match. Please double-check both fields.");
        if (confirmEl) confirmEl.focus();
        return;
    }

    userService.register(username, password, confirmPassword);
}

function login()
{
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    userService.login(username, password);
    hideModalForm();
}

function togglePasswordVisibility(inputId, button)
{
    const input = document.getElementById(inputId);
    if (!input || !button) return;

    const isPassword = input.type === "password";
    input.type = isPassword ? "text" : "password";

    button.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
    button.setAttribute("aria-pressed", isPassword ? "true" : "false");

    const openIcon = button.querySelector(".eye-open");
    const closedIcon = button.querySelector(".eye-closed");
    if (openIcon && closedIcon)
    {
        openIcon.classList.toggle("hidden", isPassword);
        closedIcon.classList.toggle("hidden", !isPassword);
    }
}

function showImageDetailForm(product, imageUrl)
{
    const imageDetail = {
        name: product,
        imageUrl: imageUrl
    };

    templateBuilder.build('image-detail', imageDetail, 'login');
}

function setMainLayoutMode(isLanding)
{
    const main = document.getElementById("main");
    if (main)
    {
        main.classList.toggle("landing-mode", Boolean(isLanding));
    }
}

function setActiveNav(navKey)
{
    const navItems = document.querySelectorAll("header .nav-link-item");
    navItems.forEach(item => {
        item.classList.toggle("active", item.getAttribute("data-nav") === navKey);
    });
}

/* ===== Home Landing Page ===== */
function loadHome(afterBuildCallback)
{
    setActiveNav("home");
    setMainLayoutMode(true);
    templateBuilder.build('landing', {}, 'main', () => {
        const aboutLink = document.getElementById("about-linkedin-link");
        if (aboutLink && config && config.linkedinUrl)
        {
            aboutLink.href = config.linkedinUrl;
        }
        const githubLink = document.getElementById("about-github-link");
        if (githubLink && config && config.githubUrl)
        {
            githubLink.href = config.githubUrl;
        }

        renderBoardNotes();

        productService.getAllProductsCached().then(products => {
            hydrateLandingProducts(products);
            updateMegaMenuCounts(products);
        });

        if (typeof afterBuildCallback === "function")
        {
            afterBuildCallback();
        }
    });
}

function pickDiverseHeroShowcase(list)
{
    if (!Array.isArray(list) || list.length === 0) return [];

    const usedIds = new Set();
    const picks = [];

    const addPick = (product, tagLabel, tagClass) => {
        if (!product || usedIds.has(product.productId)) return false;
        usedIds.add(product.productId);
        picks.push({ product, tagLabel, tagClass });
        return true;
    };

    // Card 1: Mousepad / Desk Mat ("Desk Gear")
    const mousepad = list.find(p =>
        /mouse\s*pad|desk\s*mat/i.test(p.name || "") || /mousepad/i.test(p.imageUrl || "")
    ) || list.find(p =>
        p.basicClassSlug === "collectibles" && /desk|mat|pad/i.test(p.name || "")
    ) || list.find(p => p.basicClassSlug === "collectibles");
    addPick(mousepad, "Desk Gear", "tag-desk");

    // Card 2: 1 Standout Flagship Video Game (excluding God of War, Super Mario Odyssey, Forza Horizon 5)
    const excludedGames = /god of war|mario odyssey|forza horizon/i;
    const videoGames = list.filter(p => p.basicClassSlug === "video-games" && !excludedGames.test(p.name || ""));
    const flagshipGame = videoGames.find(p =>
        /zelda|breath of the wild/i.test(p.name || "") || /zelda-botw/i.test(p.imageUrl || "")
    ) || videoGames.find(p =>
        /elden ring/i.test(p.name || "") || /elden-ring/i.test(p.imageUrl || "")
    ) || videoGames.find(p => p.featured === true) || videoGames[0];
    addPick(flagshipGame, "Video Game", "tag-game");

    // Card 3: Distinct non-game, non-mousepad setup gear (Headset / Keyboard / Pro Controller)
    const gearPool = list.filter(p =>
        !usedIds.has(p.productId) &&
        p.basicClassSlug !== "video-games" &&
        !/mouse\s*pad|desk\s*mat/i.test(p.name || "")
    );
    const thirdGear = gearPool.find(p =>
        /headset/i.test(p.name || "") || /headset/i.test(p.imageUrl || "")
    ) || gearPool.find(p =>
        /keyboard/i.test(p.name || "") || /keyboard/i.test(p.imageUrl || "")
    ) || gearPool.find(p =>
        p.basicClassSlug === "controllers"
    ) || gearPool.find(p =>
        p.basicClassSlug === "pc-gear"
    ) || gearPool[0];

    if (thirdGear)
    {
        const thirdTag = thirdGear.basicClassSlug === "controllers"
            ? "Controller"
            : (thirdGear.subCategory === "Audio" || /headset|mic/i.test(thirdGear.name || "") ? "Audio Gear" : "PC Gear");
        addPick(thirdGear, thirdTag, "tag-gear");
    }

    // Safety fallback if test list has fewer than 3 products
    for (const p of list)
    {
        if (picks.length >= 3) break;
        addPick(p, p.basicClass || "Featured", "tag-gear");
    }

    return picks;
}

function hydrateLandingProducts(products)
{
    const list = Array.isArray(products) ? products : [];
    const counts = productService.getClassCounts(list);

    const setCountText = (id, count) => {
        const el = document.getElementById(id);
        if (el) el.innerText = `${count} ${count === 1 ? "Item" : "Items"}`;
    };
    setCountText("bento-count-video-games", counts["video-games"]);
    setCountText("bento-count-controllers", counts.controllers);
    setCountText("bento-count-pc-gear", counts["pc-gear"]);
    setCountText("bento-count-collectibles", counts.collectibles);

    // Hero floating 3-product diverse showcase (1 Mousepad, 1 Flagship Video Game, 1 Distinct Gear/Audio item)
    const showcase = document.getElementById("hero-showcase");
    if (showcase)
    {
        const picks = pickDiverseHeroShowcase(list);
        showcase.innerHTML = "";

        picks.forEach((entry, idx) => {
            const product = entry.product;
            const card = document.createElement("button");
            card.type = "button";
            card.className = `hero-float-card hero-float-${idx + 1}`;
            card.addEventListener("click", () => loadShop(product.basicClassSlug || "all"));

            const frame = document.createElement("div");
            frame.className = "hero-float-frame";
            const img = document.createElement("img");
            img.src = product.imageSrc;
            img.alt = product.name;
            img.onerror = () => {
                img.onerror = null;
                img.src = product.fallbackImageSrc || "./images/products/no-image.svg";
            };
            frame.appendChild(img);

            const info = document.createElement("div");
            info.className = "hero-float-info";

            const tag = document.createElement("span");
            tag.className = `hero-float-tag ${entry.tagClass}`;
            tag.innerText = entry.tagLabel;
            info.appendChild(tag);

            const title = document.createElement("span");
            title.className = "hero-float-title";
            title.innerText = product.name;
            const price = document.createElement("span");
            price.className = "hero-float-price";
            price.innerText = product.priceDisplay;
            info.appendChild(title);
            info.appendChild(price);

            card.appendChild(frame);
            card.appendChild(info);
            showcase.appendChild(card);
        });
    }

    // Live 4-item Master Picks row
    const picksContainer = document.getElementById("landing-master-picks");
    if (picksContainer)
    {
        const featured = list.filter(p => p.featured === true);
        const masterPicks = (featured.length >= 4 ? featured : list).slice(0, 4);
        picksContainer.innerHTML = "";

        if (masterPicks.length === 0)
        {
            picksContainer.innerHTML = `<div class="empty-catalog"><p>Start the Spring Boot API at http://localhost:8080 to see live Master Picks.</p></div>`;
            return;
        }

        masterPicks.forEach(product => {
            const card = document.createElement("div");
            card.className = "product card-buttercream landing-pick-card";
            card.setAttribute("data-category", String(product.categoryId || ""));
            card.setAttribute("data-basic-class", product.basicClassSlug || "");

            const body = document.createElement("div");
            body.className = "product-body";

            const banner = document.createElement("div");
            banner.className = "photo-banner";

            if (product.ribbonText)
            {
                const ribbon = document.createElement("div");
                ribbon.className = `corner-ribbon ${product.ribbonClass || ""}`;
                ribbon.innerText = product.ribbonText;
                banner.appendChild(ribbon);
            }

            const img = document.createElement("img");
            img.src = product.imageSrc;
            img.alt = product.name;
            img.onerror = () => {
                img.onerror = null;
                img.src = product.fallbackImageSrc || "./images/products/no-image.svg";
            };
            img.addEventListener("click", () => showImageDetailForm(product.name, img.src));
            banner.appendChild(img);
            body.appendChild(banner);

            const badges = document.createElement("div");
            badges.className = "product-badges";
            const clsBadge = document.createElement("span");
            clsBadge.className = `badge-pill class-badge class-${product.basicClassSlug}`;
            clsBadge.innerText = product.basicClass;
            badges.appendChild(clsBadge);
            if (product.secondaryBadge)
            {
                const sep = document.createElement("span");
                sep.className = "pill-sep";
                sep.innerHTML = "&bull;";
                const subBadge = document.createElement("span");
                subBadge.className = "badge-pill subclass-badge";
                subBadge.innerText = product.secondaryBadge;
                badges.appendChild(sep);
                badges.appendChild(subBadge);
            }
            body.appendChild(badges);

            const title = document.createElement("h4");
            title.className = "product-title";
            title.title = product.name;
            title.innerText = product.name;
            body.appendChild(title);

            const descWrap = document.createElement("div");
            descWrap.className = "product-description";
            const descP = document.createElement("p");
            descP.innerText = product.description || "";
            descWrap.appendChild(descP);
            body.appendChild(descWrap);

            const footer = document.createElement("div");
            footer.className = "product-footer";

            const priceRow = document.createElement("div");
            priceRow.className = "price-stock-row";
            const priceEl = document.createElement("h4");
            priceEl.className = `price ${product.priceColorClass || "price-amber"}`;
            priceEl.innerText = product.priceDisplay;
            priceRow.appendChild(priceEl);

            if (product.stockPillText)
            {
                const stockEl = document.createElement("span");
                stockEl.className = `stock-pill ${product.stockPillClass || ""}`;
                stockEl.innerText = product.stockPillText;
                priceRow.appendChild(stockEl);
            }
            footer.appendChild(priceRow);

            const ctaBtn = document.createElement("button");
            ctaBtn.type = "button";
            ctaBtn.className = `btn cta-pill ${product.ctaClass || "btn-poke-red"}`;
            ctaBtn.innerHTML = `Add to Bag <i class="fa-solid fa-cart-shopping"></i>`;
            ctaBtn.addEventListener("click", (event) => addToBagFromLanding(product.productId, event));
            footer.appendChild(ctaBtn);

            card.appendChild(body);
            card.appendChild(footer);
            picksContainer.appendChild(card);
        });
    }
}

function addToBagFromLanding(productId, eventOrButton)
{
    cartService.addToCart(productId, eventOrButton);
}

function openProfileOrLogin()
{
    if (!userService || !userService.isLoggedIn())
    {
        showLoginForm();
        return;
    }
    editProfile();
}

function scrollToAbout()
{
    const aboutEl = document.getElementById("about-store");
    if (aboutEl)
    {
        setActiveNav("about");
        aboutEl.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
    }

    loadHome(() => {
        setActiveNav("about");
        const target = document.getElementById("about-store");
        if (target)
        {
            target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    });
}

/* ===== Bulletin Board Notes (localStorage) ===== */
function getBoardNotes()
{
    try
    {
        const raw = localStorage.getItem(BOARD_NOTES_STORAGE_KEY);
        if (raw)
        {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length > 0)
            {
                return parsed;
            }
        }
    }
    catch (e)
    {
        // fall through to seed notes
    }

    try
    {
        localStorage.setItem(BOARD_NOTES_STORAGE_KEY, JSON.stringify(DEFAULT_BOARD_NOTES));
    }
    catch (e)
    {
        // ignore storage failures
    }
    return [...DEFAULT_BOARD_NOTES];
}

function renderBoardNotes()
{
    const listEl = document.getElementById("trainer-board-notes");
    if (!listEl) return;

    const notes = getBoardNotes();
    listEl.innerHTML = "";

    notes.slice(0, 6).forEach(note => {
        const item = document.createElement("div");
        item.className = "trainer-note-item";

        const header = document.createElement("div");
        header.className = "trainer-note-meta";
        const author = document.createElement("strong");
        author.textContent = note.author || "Trainer";
        const time = document.createElement("span");
        time.textContent = note.time || "Just now";
        header.appendChild(author);
        header.appendChild(time);

        const body = document.createElement("p");
        body.textContent = note.text || "";

        item.appendChild(header);
        item.appendChild(body);
        listEl.appendChild(item);
    });
}

function pinBoardNote(event)
{
    if (event) event.preventDefault();
    const authorInput = document.getElementById("board-note-author");
    const textInput = document.getElementById("board-note-text");
    if (!authorInput || !textInput) return;

    const author = authorInput.value.trim();
    const text = textInput.value.trim();
    if (!author || !text) return;

    const notes = getBoardNotes();
    notes.unshift({ author, text, time: "Just now" });

    try
    {
        localStorage.setItem(BOARD_NOTES_STORAGE_KEY, JSON.stringify(notes.slice(0, 20)));
    }
    catch (e)
    {
        // ignore storage errors
    }

    authorInput.value = "";
    textInput.value = "";
    renderBoardNotes();
}

/* ===== Shop Catalog Area ===== */
function loadShop(initialClassSlug, options)
{
    const opts = options || {};
    const slug = (initialClassSlug || "all").trim().toLowerCase();

    if (slug === "featured")
    {
        setActiveNav("bestsellers");
        productService.setBasicClassFilter("");
        productService.clearCategoryFilter();
        productService.sortBy = "featured";
    }
    else
    {
        setActiveNav("shop");
        if (opts.sortBy)
        {
            productService.sortBy = opts.sortBy;
        }

        if (slug === "all" || slug === "")
        {
            productService.setBasicClassFilter("");
            productService.clearCategoryFilter();
        }
        else if (slug === "video-games")
        {
            productService.setBasicClassFilter("video-games");
            productService.clearCategoryFilter();
        }
        else if (slug === "controllers" || slug === "pc-audio-gear" || slug === "pc-gear" || slug === "collectibles")
        {
            productService.setBasicClassFilter(slug);
            productService.addCategoryFilter(3);
        }
    }

    setMainLayoutMode(false);
    templateBuilder.build('home', {}, 'main', () => {
        syncFilterControls();
        categoryService.getAllCategories((categories) => {
            loadCategories(categories);
            syncFilterControls();
        });
        productService.search();
    });
}

function loadShopFreeVault()
{
    loadShop("all", { sortBy: "price-asc" });
}

function browseGames()
{
    loadShop("all");
}

function browseBestSellers()
{
    loadShop("featured");
}

/* ===== Hover Mega-Menu ===== */
function openMegaMenu()
{
    productService.getAllProductsCached().then(products => {
        updateMegaMenuCounts(products);
        previewMegaCategory(activeMegaCategory || "all");
    });
}

function updateMegaMenuCounts(products)
{
    const counts = productService.getClassCounts(products);
    const map = {
        all: counts.all,
        "video-games": counts["video-games"],
        controllers: counts.controllers,
        "pc-audio-gear": counts["pc-gear"],
        collectibles: counts.collectibles
    };

    Object.entries(map).forEach(([key, val]) => {
        document.querySelectorAll(`[data-mega-count="${key}"]`).forEach(el => {
            el.innerText = String(val);
        });
    });
}

function previewMegaCategory(slug)
{
    activeMegaCategory = slug || "all";
    const label = MEGA_CLASS_LABELS[activeMegaCategory] || "All Items";

    document.querySelectorAll(".mega-cat-item").forEach(btn => {
        btn.classList.toggle("active", btn.getAttribute("data-mega-class") === activeMegaCategory);
    });

    const titleEl = document.getElementById("mega-preview-title");
    if (titleEl) titleEl.innerText = `Featured in ${label}`;

    const viewAllBtn = document.getElementById("mega-view-all-btn");
    if (viewAllBtn)
    {
        viewAllBtn.innerText = `View all in ${label} →`;
        viewAllBtn.setAttribute("onclick", `openShopFromMega('${activeMegaCategory}')`);
    }

    const grid = document.getElementById("mega-preview-grid");
    if (!grid) return;

    productService.getAllProductsCached().then(allProducts => {
        const matching = productService.getProductsForClass(activeMegaCategory, allProducts);
        const sorted = [...matching].sort((a, b) => (b.featured === true ? 1 : 0) - (a.featured === true ? 1 : 0));
        const previewItems = sorted.slice(0, 4);

        grid.innerHTML = "";
        if (previewItems.length === 0)
        {
            grid.innerHTML = `<div class="mega-empty">No items available</div>`;
            return;
        }

        previewItems.forEach(item => {
            const tile = document.createElement("button");
            tile.type = "button";
            tile.className = "mega-mini-card";
            tile.addEventListener("click", () => openShopFromMega(activeMegaCategory));

            const imgWrap = document.createElement("div");
            imgWrap.className = "mega-mini-thumb";
            const img = document.createElement("img");
            img.src = item.imageSrc;
            img.alt = item.name;
            img.onerror = () => {
                img.onerror = null;
                img.src = item.fallbackImageSrc || "./images/products/no-image.svg";
            };
            imgWrap.appendChild(img);

            const info = document.createElement("div");
            info.className = "mega-mini-info";
            const nameEl = document.createElement("div");
            nameEl.className = "mega-mini-name";
            nameEl.innerText = item.name;
            const priceEl = document.createElement("div");
            priceEl.className = "mega-mini-price";
            priceEl.innerText = item.priceDisplay;
            info.appendChild(nameEl);
            info.appendChild(priceEl);

            tile.appendChild(imgWrap);
            tile.appendChild(info);
            grid.appendChild(tile);
        });
    });
}

function closeMegaMenu()
{
    document.querySelectorAll(".shop-mega-trigger").forEach(el => {
        el.classList.add("mega-force-closed");
    });
}

function clearMegaForceClose()
{
    document.querySelectorAll(".shop-mega-trigger").forEach(el => {
        el.classList.remove("mega-force-closed");
    });
}

function openShopFromMega(slug)
{
    if (typeof soundService !== "undefined" && soundService)
    {
        soundService.playBlip();
    }
    closeMegaMenu();
    loadShop(slug || "all");
}

/* ===== Search & Shop Filter Controls ===== */
function handleSearchInput(value)
{
    productService.searchQuery = (value || "").trim();

    if (!document.getElementById("filter"))
    {
        loadShop("all");
        return;
    }

    productService.renderProducts();
}

function submitSearch(event)
{
    if (event) event.preventDefault();
    const input = document.getElementById("product-search");
    if (input)
    {
        handleSearchInput(input.value);
    }
}

function syncDepartmentTabs(basicClassSlug)
{
    const activeSlug = productService.normalizeClassSlug(basicClassSlug);
    const tabs = document.querySelectorAll(".dept-tab");
    tabs.forEach(tab => {
        const tabSlug = productService.normalizeClassSlug(tab.getAttribute("data-basic-class") || "");
        const isActive = tabSlug === activeSlug && basicClassSlug !== "__category_3__";
        tab.classList.toggle("active", isActive);
        tab.setAttribute("aria-selected", isActive ? "true" : "false");
    });
}

function getActiveBasicClassTab()
{
    if (productService.basicClassFilter)
    {
        return productService.basicClassFilter;
    }
    const cat = Number(productService.filter.cat || 0);
    if (cat === 1 || cat === 2) return "video-games";
    if (cat === 3) return "__category_3__";
    return "";
}

function syncSubcategoryPills(subCategory)
{
    const activeSub = subCategory || "";
    const pills = document.querySelectorAll(".subcat-pill");
    pills.forEach(pill => {
        const isActive = (pill.getAttribute("data-subcategory") || "") === activeSub;
        pill.classList.toggle("active", isActive);
        pill.setAttribute("aria-pressed", isActive ? "true" : "false");
    });
}

function selectSubcategoryPill(subCategory)
{
    const subSelect = document.getElementById("subcategory-select");
    if (subSelect)
    {
        subSelect.value = subCategory || "";
    }

    syncSubcategoryPills(subCategory);
    productService.addSubcategoryFilter(subCategory || "");
    productService.search();
}

function syncFilterControls()
{
    const activeCat = productService.filter.cat ? String(productService.filter.cat) : "0";
    const categorySelect = document.getElementById("category-select");
    if (categorySelect) categorySelect.value = activeCat;

    const activeSub = productService.filter.subCategory || "";
    const subSelect = document.getElementById("subcategory-select");
    if (subSelect) subSelect.value = activeSub;

    const sortSelect = document.getElementById("sort-select");
    if (sortSelect) sortSelect.value = productService.sortBy || "class-default";

    const searchInput = document.getElementById("product-search");
    if (searchInput && document.activeElement !== searchInput)
    {
        searchInput.value = productService.searchQuery || "";
    }

    const minSlider = document.getElementById("min-price");
    const minDisplay = document.getElementById("min-price-display");
    if (minSlider && minDisplay)
    {
        const minVal = productService.filter.minPrice || 0;
        minSlider.value = minVal;
        minDisplay.innerText = minVal;
    }

    const maxSlider = document.getElementById("max-price");
    const maxDisplay = document.getElementById("max-price-display");
    if (maxSlider && maxDisplay)
    {
        const maxVal = productService.filter.maxPrice || (maxSlider.max || 300);
        maxSlider.value = maxVal;
        maxDisplay.innerText = maxVal;
    }

    syncDepartmentTabs(getActiveBasicClassTab());
    syncSubcategoryPills(activeSub);
}

function selectBasicClass(basicClassSlug, backendCategoryId)
{
    if (typeof soundService !== "undefined" && soundService)
    {
        soundService.playBlip();
    }
    const catId = backendCategoryId !== undefined ? Number(backendCategoryId) : 0;
    const categorySelect = document.getElementById("category-select");
    if (categorySelect)
    {
        categorySelect.value = String(catId);
    }

    productService.setBasicClassFilter(basicClassSlug || "");
    productService.addCategoryFilter(catId);
    syncDepartmentTabs(basicClassSlug || "");
    productService.search();
}

function selectDepartment(categoryId)
{
    const cat = Number(categoryId || 0);
    if (cat === 1 || cat === 2) selectBasicClass("video-games", 0);
    else if (cat === 3) selectBasicClass("", 3);
    else selectBasicClass("", 0);
}

function setSort(control)
{
    productService.setSort(control.value);
}

function editProfile()
{
    setMainLayoutMode(false);
    setActiveNav("profile");
    profileService.loadProfile();
}

function saveProfile()
{
    const firstName = document.getElementById("firstName").value;
    const lastName = document.getElementById("lastName").value;
    const phone = document.getElementById("phone").value;
    const email = document.getElementById("email").value;
    const address = document.getElementById("address").value;
    const city = document.getElementById("city").value;
    const state = document.getElementById("state").value;
    const zip = document.getElementById("zip").value;

    const profile = {
        firstName,
        lastName,
        phone,
        email,
        address,
        city,
        state,
        zip
    };

    profileService.updateProfile(profile);
}

function showCart()
{
    setMainLayoutMode(false);
    setActiveNav("cart");
    if (cartService)
    {
        cartService.lastOrderConfirmation = null;
        cartService.loadCartPage();
    }
}

function clearCart()
{
    if (cartService)
    {
        cartService.clearCart();
    }
}

function checkoutCart()
{
    if (cartService)
    {
        cartService.checkout();
    }
}

function setCategory(control)
{
    productService.setBasicClassFilter("");
    productService.addCategoryFilter(control.value);
    syncDepartmentTabs(getActiveBasicClassTab());
    productService.search();
}

function setSubcategory(control)
{
    const value = control ? control.value : "";
    syncSubcategoryPills(value);
    productService.addSubcategoryFilter(value);
    productService.search();
}

function setMinPrice(control)
{
    const label = document.getElementById("min-price-display");
    if (label) label.innerText = control.value;

    const value = control.value != 0 ? control.value : "";
    productService.addMinPriceFilter(value);
    productService.search();
}

function setMaxPrice(control)
{
    const label = document.getElementById("max-price-display");
    if (label) label.innerText = control.value;

    const maxLimit = Number(control.max) || 300;
    const value = Number(control.value) < maxLimit ? control.value : "";
    productService.addMaxPriceFilter(value);
    productService.search();
}

function closeError(control)
{
    setTimeout(() => {
        control.click();
    }, 3000);
}

document.addEventListener('DOMContentLoaded', () => {
    loadHome();
});
