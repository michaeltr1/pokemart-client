let productService;

class ProductService {

    photos = [];
    products = [];
    sortBy = "class-default";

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

    getClassLabel(categoryId)
    {
        const id = Number(categoryId);
        if (id === 1) return "Console Class";
        if (id === 2) return "PC Class";
        if (id === 3) return "Gear Class";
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
                    if (catA !== catB) return catA - catB;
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
        const hasStock = product.stock !== undefined && product.stock !== null;
        const stockNum = hasStock ? Number(product.stock) : 0;
        const itemClassLabel = this.getClassLabel(product.categoryId);

        let stockText = "";
        let stockClass = "";
        if (hasStock)
        {
            if (stockNum > 0)
            {
                stockText = `In Stock (${stockNum})`;
            }
            else
            {
                stockText = "Out of Stock";
                stockClass = "out-of-stock";
            }
        }

        if (this.photos.length > 0 && !this.hasPhoto(product.imageUrl))
        {
            product.imageUrl = "no-image.jpg";
        }

        return {
            ...product,
            subCategory: normalizedSubCategory,
            featured: product.featured === true,
            itemClassLabel: itemClassLabel,
            priceDisplay: isFree ? "FREE" : `$${priceNum.toFixed(2)}`,
            priceClass: isFree ? "price-free" : "",
            priceSubtext: isFree ? "$0.00" : "",
            stockText: stockText,
            stockClass: stockClass
        };
    }

    renderProducts()
    {
        const sortedProducts = this.sortProducts(this.products);
        const data = {
            products: sortedProducts,
            isEmpty: sortedProducts.length === 0
        };

        const countEl = document.getElementById("catalog-count");
        if (countEl)
        {
            const total = sortedProducts.length;
            countEl.innerText = `${total} ${total === 1 ? "item" : "items"}`;
        }

        templateBuilder.build('product', data, 'content', this.enableButtons);
    }

    search()
    {
        const url = `${config.baseUrl}/products${this.filter.queryString()}`;

        axios.get(url)
             .then(response => {
                 const rawProducts = Array.isArray(response.data) ? response.data : [];
                 this.products = rawProducts.map(product => this.decorateProduct(product));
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
