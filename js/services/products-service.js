let productService;

class ProductService {

    photos = [];
    products = [];
    allProductsCache = null;
    allProductsPromise = null;
    sortBy = "class-default";
    searchQuery = "";
    basicClassFilter = "";
    imageOverrides = {
        "gta-5.jpg": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/271590/header.jpg",
        "valorant.jpg": "./images/products/valorant.svg",
        "no-image.jpg": "./images/products/no-image.svg"
    };

    filter = {
        cat: undefined,
        minPrice: undefined,
        maxPrice: undefined,
        subCategory: undefined,
        queryString: () => {
            let qs = "";
            if(this.filter.cat){ qs = `cat=${this.filter.cat}`; }
            if(this.filter.minPrice)
            {
                const minP = `minPrice=${this.filter.minPrice}`;
                if(qs.length>0) {   qs += `&${minP}`; }
                else { qs = minP; }
            }
            if(this.filter.maxPrice)
            {
                const maxP = `maxPrice=${this.filter.maxPrice}`;
                if(qs.length>0) {   qs += `&${maxP}`; }
                else { qs = maxP; }
            }
            if(this.filter.subCategory)
            {
                const sub = `subCategory=${this.filter.subCategory}`;
                if(qs.length>0) {   qs += `&${sub}`; }
                else { qs = sub; }
            }

            return qs.length > 0 ? `?${qs}` : "";
        }
    }

    constructor() {

        //load list of photos into memory
        axios.get("./images/products/photos.json")
            .then(response => {
                this.photos = response.data;
            });
    }

    hasPhoto(photo){
        return this.photos.filter(p => p == photo).length > 0;
    }

    resolveImageSrc(imageUrl)
    {
        if (!imageUrl)
        {
            return "./images/products/no-image.svg";
        }
        if (/^https?:\/\//i.test(imageUrl))
        {
            return imageUrl;
        }
        if (this.imageOverrides[imageUrl])
        {
            return this.imageOverrides[imageUrl];
        }
        if (this.photos.length > 0 && !this.hasPhoto(imageUrl))
        {
            return "./images/products/no-image.svg";
        }
        return `./images/products/${imageUrl}`;
    }

    resolveFallbackImageSrc(imageUrl)
    {
        if (imageUrl === "gta-5.jpg")
        {
            return "./images/products/gta-5.svg";
        }
        if (imageUrl === "valorant.jpg")
        {
            return "./images/products/valorant.svg";
        }
        return "./images/products/no-image.svg";
    }

    classifyProduct(product)
    {
        const catId = Number(product.categoryId || 0);
        const subCat = product.subCategory ?? product.subcategory ?? "";
        const name = product.name || "";

        if (catId === 1 || catId === 2)
        {
            return {
                basicClass: "Video Games",
                basicClassSlug: "video-games",
                basicClassOrder: 1,
                platformTag: catId === 1 ? "Console" : "PC"
            };
        }
        if (subCat === "Controller" || /charging station|controller/i.test(name))
        {
            return {
                basicClass: "Controllers",
                basicClassSlug: "controllers",
                basicClassOrder: 2,
                platformTag: ""
            };
        }
        if (["Audio", "Peripheral", "Display", "Streaming"].includes(subCat))
        {
            return {
                basicClass: "Audio & PC Gear",
                basicClassSlug: "pc-gear",
                basicClassOrder: 3,
                platformTag: ""
            };
        }
        return {
            basicClass: "Collectibles",
            basicClassSlug: "collectibles",
            basicClassOrder: 4,
            platformTag: ""
        };
    }

    getClassLabel(categoryId)
    {
        const id = Number(categoryId);
        if (id === 1 || id === 2) return "Video Games";
        if (id === 3) return "Collectibles";
        return "";
    }

    addCategoryFilter(cat)
    {
        if(cat == 0 || cat == "") this.clearCategoryFilter();
        else this.filter.cat = cat;
    }
    addMinPriceFilter(price)
    {
        if(price == 0 || price == "") this.clearMinPriceFilter();
        else this.filter.minPrice = price;
    }
    addMaxPriceFilter(price)
    {
        if(price == 0 || price == "") this.clearMaxPriceFilter();
        else this.filter.maxPrice = price;
    }
    addSubcategoryFilter(subCategory)
    {
        if(subCategory == "") this.clearSubcategoryFilter();
        else this.filter.subCategory = subCategory;
    }

    clearCategoryFilter()
    {
        this.filter.cat = undefined;
    }
    clearMinPriceFilter()
    {
        this.filter.minPrice = undefined;
    }
    clearMaxPriceFilter()
    {
        this.filter.maxPrice = undefined;
    }
    clearSubcategoryFilter()
    {
        this.filter.subCategory = undefined;
    }

    setSort(sortMode)
    {
        this.sortBy = sortMode || "class-default";
        this.renderProducts();
    }

    setSearchQuery(query)
    {
        this.searchQuery = (query || "").trim();
        this.renderProducts();
    }

    normalizeClassSlug(slug)
    {
        const s = (slug || "").trim().toLowerCase();
        if (!s || s === "all") return "";
        if (s === "pc-audio-gear") return "pc-gear";
        return s;
    }

    setBasicClassFilter(slug)
    {
        this.basicClassFilter = this.normalizeClassSlug(slug);
    }

    getProductsForClass(slug, sourceList)
    {
        const list = Array.isArray(sourceList) ? sourceList : (this.allProductsCache || this.products || []);
        const s = (slug || "").trim().toLowerCase();
        if (!s || s === "all")
        {
            return [...list];
        }
        if (s === "featured")
        {
            return list.filter(p => p.featured === true);
        }
        const normalized = this.normalizeClassSlug(s);
        return list.filter(p => p.basicClassSlug === normalized);
    }

    getClassCounts(sourceList)
    {
        const list = Array.isArray(sourceList) ? sourceList : (this.allProductsCache || this.products || []);
        const counts = {
            all: list.length,
            "video-games": 0,
            controllers: 0,
            "pc-gear": 0,
            "pc-audio-gear": 0,
            collectibles: 0,
            featured: 0
        };

        list.forEach(p => {
            if (p.featured === true) counts.featured++;
            if (p.basicClassSlug === "video-games") counts["video-games"]++;
            else if (p.basicClassSlug === "controllers") counts.controllers++;
            else if (p.basicClassSlug === "pc-gear")
            {
                counts["pc-gear"]++;
                counts["pc-audio-gear"]++;
            }
            else if (p.basicClassSlug === "collectibles") counts.collectibles++;
        });

        return counts;
    }

    getAllProductsCached(forceRefresh = false)
    {
        if (!forceRefresh && Array.isArray(this.allProductsCache))
        {
            return Promise.resolve(this.allProductsCache);
        }

        if (!forceRefresh && this.allProductsPromise)
        {
            return this.allProductsPromise;
        }

        const url = `${config.baseUrl}/products`;
        this.allProductsPromise = axios.get(url)
            .then(response => {
                const rawProducts = Array.isArray(response.data) ? response.data : [];
                this.allProductsCache = rawProducts.map(product => this.decorateProduct(product));
                this.allProductsPromise = null;
                return this.allProductsCache;
            })
            .catch(error => {
                this.allProductsPromise = null;
                console.error("Failed to fetch cached products:", error);
                return Array.isArray(this.allProductsCache) ? this.allProductsCache : [];
            });

        return this.allProductsPromise;
    }

    filterByBasicClass(products)
    {
        if (!this.basicClassFilter)
        {
            return products;
        }
        return products.filter(p => p.basicClassSlug === this.basicClassFilter);
    }

    filterBySearch(products)
    {
        if (!this.searchQuery)
        {
            return products;
        }

        const q = this.searchQuery.toLowerCase();
        return products.filter(p =>
            (p.name || "").toLowerCase().includes(q) ||
            (p.description || "").toLowerCase().includes(q) ||
            (p.subCategory || "").toLowerCase().includes(q) ||
            (p.basicClass || "").toLowerCase().includes(q) ||
            (p.platformTag || "").toLowerCase().includes(q)
        );
    }

    sortProducts(products)
    {
        const compareText = (a, b) =>
            (a || "").localeCompare(b || "", undefined, { sensitivity: "base" });

        return [...products].sort((a, b) => {
            const catA = Number(a.categoryId || 999);
            const catB = Number(b.categoryId || 999);
            const priceA = Number(a.price || 0);
            const priceB = Number(b.price || 0);
            const subA = a.subCategory || "";
            const subB = b.subCategory || "";
            const nameA = a.name || "";
            const nameB = b.name || "";

            switch (this.sortBy)
            {
                case "featured":
                {
                    const featDiff = (b.featured === true ? 1 : 0) - (a.featured === true ? 1 : 0);
                    if (featDiff !== 0) return featDiff;
                    if (priceB !== priceA) return priceB - priceA;
                    return compareText(nameA, nameB);
                }
                case "price-asc":
                    if (priceA !== priceB) return priceA - priceB;
                    return compareText(nameA, nameB);
                case "price-desc":
                    if (priceB !== priceA) return priceB - priceA;
                    return compareText(nameA, nameB);
                case "name-asc":
                    return compareText(nameA, nameB);
                case "subclass-asc":
                {
                    const subDiff = compareText(subA, subB);
                    if (subDiff !== 0) return subDiff;
                    return compareText(nameA, nameB);
                }
                case "class-default":
                default:
                {
                    const orderA = Number(a.basicClassOrder || 999);
                    const orderB = Number(b.basicClassOrder || 999);
                    if (orderA !== orderB) return orderA - orderB;
                    const subDiff = compareText(subA, subB);
                    if (subDiff !== 0) return subDiff;
                    return compareText(nameA, nameB);
                }
            }
        });
    }

    decorateProduct(product)
    {
        const normalizedSubCategory = product.subCategory ?? product.subcategory ?? "";
        const priceNum = Number(product.price || 0);
        const isFree = priceNum === 0;
        const isFeatured = product.featured === true;
        const catId = Number(product.categoryId || 0);
        const hasStock = product.stock !== undefined && product.stock !== null;
        const stockNum = hasStock ? Number(product.stock) : 0;
        const classification = this.classifyProduct({
            ...product,
            subCategory: normalizedSubCategory
        });

        let stockPillText = "";
        let stockPillClass = "";
        if (hasStock)
        {
            if (stockNum <= 0)
            {
                stockPillText = "Out of Stock";
                stockPillClass = "stock-out";
            }
            else if (stockNum <= 30)
            {
                stockPillText = "Limited!";
                stockPillClass = "stock-limited";
            }
            else
            {
                stockPillText = `${stockNum} In Stock`;
                stockPillClass = "stock-in";
            }
        }

        let ribbonText = "";
        let ribbonClass = "";
        if (isFeatured)
        {
            ribbonText = "Staff Favorite!";
            ribbonClass = "ribbon-featured";
        }
        else if (hasStock && stockNum > 0 && stockNum <= 30)
        {
            ribbonText = "Hot Pick!";
            ribbonClass = "ribbon-hot";
        }

        let cardTintClass = "card-white";
        if (isFeatured) cardTintClass = "card-buttercream";
        else if (catId === 2) cardTintClass = "card-ice";

        let priceColorClass = "price-red";
        if (isFree) priceColorClass = "price-free";
        else if (isFeatured) priceColorClass = "price-amber";
        else if (catId === 2) priceColorClass = "price-sky";

        const ctaClass = catId === 2 ? "btn-great-blue" : "btn-poke-red";
        const imageSrc = this.resolveImageSrc(product.imageUrl);
        const fallbackImageSrc = this.resolveFallbackImageSrc(product.imageUrl);

        const secondaryBadge = classification.platformTag || normalizedSubCategory;

        return {
            ...product,
            imageSrc: imageSrc,
            fallbackImageSrc: fallbackImageSrc,
            subCategory: normalizedSubCategory,
            hasSubCategory: normalizedSubCategory.length > 0,
            platformTag: classification.platformTag,
            secondaryBadge: secondaryBadge,
            hasSecondaryBadge: secondaryBadge.length > 0,
            featured: isFeatured,
            basicClass: classification.basicClass,
            basicClassSlug: classification.basicClassSlug,
            basicClassOrder: classification.basicClassOrder,
            itemClassLabel: classification.basicClass,
            cardTintClass: cardTintClass,
            ribbonText: ribbonText,
            ribbonClass: ribbonClass,
            priceDisplay: isFree ? "Free" : `$${priceNum.toFixed(2)}`,
            priceColorClass: priceColorClass,
            stockPillText: stockPillText,
            stockPillClass: stockPillClass,
            ctaClass: ctaClass
        };
    }

    renderProducts()
    {
        const classFiltered = this.filterByBasicClass(this.products);
        const filteredProducts = this.filterBySearch(classFiltered);
        const sortedProducts = this.sortProducts(filteredProducts);
        const data = {
            products: sortedProducts,
            isEmpty: sortedProducts.length === 0
        };

        const countEl = document.getElementById("catalog-count");
        if (countEl)
        {
            const total = sortedProducts.length;
            countEl.innerText = `${total} ${total === 1 ? "Item" : "Items"} Found`;
        }

        templateBuilder.build('product', data, 'content', this.enableButtons);
    }

    search()
    {
        const qs = this.filter.queryString();
        const url = `${config.baseUrl}/products${qs}`;

        if (!qs && Array.isArray(this.allProductsCache))
        {
            this.products = [...this.allProductsCache];
            this.renderProducts();
            return;
        }

        axios.get(url)
             .then(response => {
                 const rawProducts = Array.isArray(response.data) ? response.data : [];
                 this.products = rawProducts.map(product => this.decorateProduct(product));
                 if (!qs)
                 {
                     this.allProductsCache = [...this.products];
                 }
                 this.renderProducts();
             })
            .catch(error => {

                const data = {
                    error: "Searching products failed."
                };

                templateBuilder.append("error", data, "errors")
            });
    }

    enableButtons()
    {
        const buttons = [...document.querySelectorAll(".add-button")];

        if(userService.isLoggedIn())
        {
            buttons.forEach(button => {
                button.classList.remove("invisible")
            });
        }
        else
        {
            buttons.forEach(button => {
                button.classList.add("invisible")
            });
        }
    }

}





document.addEventListener('DOMContentLoaded', () => {
    productService = new ProductService();

});
