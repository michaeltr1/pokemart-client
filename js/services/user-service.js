
let userService;

class UserService {
    currentUser = {};

    constructor()
    {
        this.loadUser();
    }

    getHeader()
    {
        if(this.currentUser.token) {
            return {
                    'Authorization': `Bearer ${this.currentUser.token}`
            };
        }

        return {};
    }

    saveUser(user)
    {
        this.currentUser = {
            token: user.token,
            userId: user.user.id,
            username: user.user.username,
            role: user.user.authorities[0].name
        }
        localStorage.setItem('user', JSON.stringify(this.currentUser));
    }

    loadUser()
    {
        const user = localStorage.getItem('user');
        if(user)
        {
            this.currentUser = JSON.parse(user);
            axios.defaults.headers.common['Authorization'] = `Bearer ${this.currentUser.token}`;
        }
    }

    getHeaders()
    {
        const headers = {
            'Content-Type': 'application/json'
        }

        if(this.currentUser.token)
        {
            headers.Authorization = `Bearer ${this.currentUser.token}`;
        }

        return headers;
    }

    getUserName()
    {
        return this.isLoggedIn() ? this.currentUser.username : '';
    }

    isLoggedIn()
    {
        return this.currentUser.token !== undefined;
    }

    getCurrentUser()
    {
        return this.currentUser;
    }

    setHeaderLogin()
    {
        const user = {
                username: this.getUserName(),
                loggedin: this.isLoggedIn(),
                loggedout: !this.isLoggedIn()
            };

        templateBuilder.build('header', user, 'header-user', () => {
            if (cartService)
            {
                cartService.updateCartDisplay();
            }
            if (typeof soundService !== "undefined" && soundService)
            {
                soundService.updateToggleButton();
            }
            if (typeof avatarService !== "undefined" && avatarService)
            {
                avatarService.applyAvatarToDOM();
            }
            if (typeof battleService !== "undefined" && battleService)
            {
                battleService.applyVictoryBadgeToHeader();
            }
        });
    }

    register (username, password, confirm)
    {
        const url = `${config.baseUrl}/register`;
        const registerPayload = {
            username: username,
            password: password,
            confirmPassword: confirm,
            role: 'USER'
        };

        return axios.post(url, registerPayload)
             .then(() => {
                 if (typeof hideModalForm === "function")
                 {
                     hideModalForm();
                 }

                 this.login(username, password);

                 if (typeof soundService !== "undefined" && soundService)
                 {
                     soundService.playCheckoutJingle();
                 }

                 templateBuilder.append("message", {
                     message: `Account created! Welcome to PokéMart, ${username}!`
                 }, "errors");
             })
            .catch(error => {
                const status = error.response ? error.response.status : null;
                const respData = error.response ? error.response.data : null;
                const serverMsg = (respData && typeof respData === "object" && respData.message)
                    ? respData.message
                    : (typeof respData === "string" ? respData.trim() : "");

                let friendlyError = "User registration failed. Please try again.";
                if (status === 409 || /exist|taken|duplicate/i.test(serverMsg))
                {
                    friendlyError = "That username is already taken — try another one.";
                }
                else if (serverMsg)
                {
                    friendlyError = serverMsg;
                }
                else if (status === 400)
                {
                    friendlyError = "That username is already taken or invalid — try another one.";
                }

                if (typeof soundService !== "undefined" && soundService)
                {
                    soundService.playError();
                }

                if (typeof showRegisterInlineError === "function")
                {
                    showRegisterInlineError(friendlyError);
                }
                else
                {
                    templateBuilder.append("error", { error: friendlyError }, "errors");
                }
            });
    }

    login (username, password)
    {
        const url = `${config.baseUrl}/login`;
        const login = {
            username: username,
            password: password
        };

        axios.post(url, login)
            .then(response => {
                this.saveUser(response.data);
                axios.defaults.headers.common['Authorization'] = `Bearer ${this.currentUser.token}`;
                this.setHeaderLogin();

                productService.enableButtons();

                if (cartService && cartService.pendingProductId !== null && cartService.pendingProductId !== undefined)
                {
                    const savedProductId = cartService.pendingProductId;
                    cartService.pendingProductId = null;
                    cartService.addToCart(savedProductId, null, true);
                }
                else if (cartService)
                {
                    cartService.loadCart();
                }
            })
            .catch(error => {
                if (typeof soundService !== "undefined" && soundService)
                {
                    soundService.playError();
                }
                const data = {
                    error: "Login failed."
                };

                templateBuilder.append("error", data, "errors")
            })
    }

    logout()
    {
        localStorage.removeItem('user');
        delete axios.defaults.headers.common['Authorization'];
        this.currentUser = {};

        if (cartService)
        {
            cartService.lastOrderConfirmation = null;
            cartService.pendingProductId = null;
            cartService.cart = {
                items: [],
                total: 0
            };
            cartService.updateCartDisplay();
        }

        this.setHeaderLogin();

        productService.enableButtons();
        loadHome();
    }

}

document.addEventListener('DOMContentLoaded', () => {
    userService = new UserService();
    userService.setHeaderLogin();
});
