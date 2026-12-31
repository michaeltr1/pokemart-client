
function showLoginForm()
{
    templateBuilder.build('login-form', {}, 'login');
}

function hideModalForm()
{
    templateBuilder.clear('login');
}

function login()
{
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    userService.login(username, password);
    hideModalForm()
}

function showImageDetailForm(product, imageUrl)
{
    const imageDetail = {
        name: product,
        imageUrl: imageUrl
    };

    templateBuilder.build('image-detail',imageDetail,'login')
}

function loadHome()
{
    templateBuilder.build('home', {}, 'main', () => {
        syncFilterControls();
        categoryService.getAllCategories((categories) => {
            loadCategories(categories);
            syncFilterControls();
        });
        productService.search();
    });
}

function syncDepartmentTabs(categoryId)
{
    const activeCat = String(categoryId || 0);
    const tabs = document.querySelectorAll(".dept-tab");
    tabs.forEach(tab => {
        const isActive = tab.getAttribute("data-category") === activeCat;
        tab.classList.toggle("active", isActive);
        tab.setAttribute("aria-selected", isActive ? "true" : "false");
    });
}

function syncFilterControls()
{
    const activeCat = productService.filter.cat ? String(productService.filter.cat) : "0";
    const categorySelect = document.getElementById("category-select");
    if (categorySelect) categorySelect.value = activeCat;

    const subSelect = document.getElementById("subcategory-select");
    if (subSelect) subSelect.value = productService.filter.subCategory || "";

    const sortSelect = document.getElementById("sort-select");
    if (sortSelect) sortSelect.value = productService.sortBy || "class-default";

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

    syncDepartmentTabs(activeCat);
}

function selectDepartment(categoryId)
{
    const categorySelect = document.getElementById("category-select");
    if (categorySelect)
    {
        categorySelect.value = String(categoryId);
    }

    syncDepartmentTabs(categoryId);
    productService.addCategoryFilter(categoryId);
    productService.search();
}

function setSort(control)
{
    productService.setSort(control.value);
}

function editProfile()
{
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
    cartService.loadCartPage();
}

function clearCart()
{
    cartService.clearCart();
    cartService.loadCartPage();
}

function setCategory(control)
{
    syncDepartmentTabs(control.value);
    productService.addCategoryFilter(control.value);
    productService.search();

}

function setSubcategory(control)
{
    productService.addSubcategoryFilter(control.value);
    productService.search();

}

function setMinPrice(control)
{
    // const slider = document.getElementById("min-price");
    const label = document.getElementById("min-price-display")
    label.innerText = control.value;

    const value = control.value != 0 ? control.value : "";
    productService.addMinPriceFilter(value)
    productService.search();

}

function setMaxPrice(control)
{
    // const slider = document.getElementById("min-price");
    const label = document.getElementById("max-price-display")
    label.innerText = control.value;

    const maxLimit = Number(control.max) || 300;
    const value = Number(control.value) < maxLimit ? control.value : "";
    productService.addMaxPriceFilter(value)
    productService.search();

}

function closeError(control)
{
    setTimeout(() => {
        control.click();
    },3000);
}

document.addEventListener('DOMContentLoaded', () => {

    loadHome();
});
