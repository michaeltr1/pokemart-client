# 🔴 PokéMart E-Commerce REST API (`pokemart-api`)

[![Frontend Repo](https://img.shields.io/badge/Frontend_Repo-pokemart--client-E3350D?style=for-the-badge&logo=github&logoColor=white)](https://github.com/michaeltr1/pokemart-client)
[![Project Board](https://img.shields.io/badge/Kanban_Board-PokeMart_PB-2563EB?style=for-the-badge&logo=github&logoColor=white)](https://github.com/users/michaeltr1/projects)

A full-stack e-commerce RESTful API built with **Java**, **Spring Boot**, and **MySQL** that powers the [**PokéMart Flagship Storefront (`pokemart-client`)**](https://github.com/michaeltr1/pokemart-client). Built as a capstone project, it manages stateless JWT authentication, role-based access control (`ROLE_USER` / `ROLE_ADMIN`), dynamic multi-filter product queries across a 62-item gaming & desk gear catalog, persistent MySQL shopping carts, customer shipping profiles, and transactional order history.

---

## 🔗 Full-Stack Architecture & Companion Frontend

* **Companion Frontend Repo:** [`github.com/michaeltr1/pokemart-client`](https://github.com/michaeltr1/pokemart-client)
* **GitHub Project Board (`PokeMart PB`):** [`github.com/users/michaeltr1/projects`](https://github.com/users/michaeltr1/projects)
* **How Backend & Frontend Connect:**
  * **Guest-to-Account Cart Flow (`POST /register`, `POST /login`, `POST /cart/products/{id}`):** Visitors browsing the storefront can click **Add to Bag**, register an account on the spot, receive a JWT token, and have their selected product persisted straight to MySQL.
  * **Catalog & Multi-Filter Search (`GET /categories`, `GET /products`):** Feeds the 62-item Shop view, department collections, item-class sorting, and Pokéball price-range sliders.
  * **Profile-Autofilled Checkout & Order History (`GET/PUT /profile`, `POST /orders`, `DELETE /cart`):** Pre-populates saved Trainer shipping details at checkout, converts active cart items into finalized order records, and displays past purchases under **Trainer Profile**.
  * **Storefront Gamification Layer:** Includes a 24-Pokémon Trainer avatar picker, a roaming 3-Pokémon capture squad (**Pikachu**, **Sandile**, **Lickilicky**), synthesized Web Audio SFX/BGM, and a Gen 5-style boss battle arena against **Store Boss Remsey**.

---

## 📸 Application Screens

### 1. PokéMart Flagship Home Storefront & Featured Catalog Mix
<img width="3404" height="1820" alt="PokéMart Home Storefront" src="https://github.com/user-attachments/assets/4363402a-f0d4-47a4-9ae7-a7fbeecc7cc1" />

### 2. 62-Item Shop Catalog, Multi-Parameter Filtering & Pokéball Price Sliders (`/products` & `/categories` API)
<img width="3402" height="1794" alt="PokéMart Shop Catalog and Filters" src="https://github.com/user-attachments/assets/c61ef110-142c-4426-bddc-0bf6f0b21cb7" />

### 3. Persistent Cart & Profile-Autofilled Checkout (`/profile`, `/cart`, & `/orders` API)
<img width="3410" height="1802" alt="PokéMart Profile-Autofilled Checkout" src="https://github.com/user-attachments/assets/a70f0596-66a7-4f55-8d31-b62c560329c3" />

### 4. Trainer Profile & Persistent Order History (`GET/PUT /profile` & `POST /orders`)
<img width="3414" height="1812" alt="Trainer Profile and Order History" src="https://github.com/user-attachments/assets/5fa8acba-d168-49a8-a789-f03f2d992d1f" />

### 5. 24-Pokémon Trainer Profile Avatar Picker
<img width="1424" height="1538" alt="Choose Your Pokémon Avatar Modal" src="https://github.com/user-attachments/assets/952b9d36-a8e5-4209-bc3d-4d77788a0679" />

### 6. Store Boss Remsey Battle Arena (Caught Mascot Squad vs. Lv. 65 Hydreigon)
<img width="1422" height="1110" alt="Store Boss Remsey Battle Screen" src="https://github.com/user-attachments/assets/ac5b7f2c-579b-4d65-b19f-cfd265263b1b" />

---

## 🛠️ Tech Stack & Tools

* **Language & Framework:** Java, Spring Boot (Spring Web, Spring Security, JDBC)
* **Database:** MySQL (port `3306`)
* **Authentication:** Stateless JWT (JSON Web Tokens) with BCrypt password hashing
* **IDE, Build & API Testing:** IntelliJ IDEA, Apache Maven, JUnit 5, Insomnia

---

## 📡 API Endpoints Overview

> **Base URL:** `http://localhost:8080`  
> Protected endpoints tested in **Insomnia** use header: `Authorization: Bearer <your_jwt_token>`  
> *(Auth column reflects typical role access configured via Spring Security `@PreAuthorize`.)*

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/register` | Public | Register a new customer/admin account |
| `POST` | `/login` | Public | Authenticate credentials and receive a signed JWT |
| `GET` | `/categories` | Public | List all store categories (`/{id}` and `/{id}/products` also supported) |
| `POST/PUT/DELETE` | `/categories` | `ADMIN` | Create, update, or delete store categories |
| `GET` | `/products` | Public | Search/filter products (`?cat=`, `&minPrice=`, `&maxPrice=`, `&subCategory=`) |
| `POST/PUT/DELETE` | `/products` | `ADMIN` | Add, update, or remove catalog products |
| `GET` | `/cart` | `USER` | Fetch the logged-in user's persistent MySQL shopping cart |
| `POST` | `/cart/products/{id}` | `USER` | Add item to cart (or increment existing quantity) |
| `PUT` | `/cart/products/{id}` | `USER` | Update quantity of a specific cart item |
| `DELETE` | `/cart` | `USER` | Clear all items from the user's shopping cart |
| `GET / PUT` | `/profile` | `USER` | Retrieve or update customer profile & default shipping info |
| `POST` | `/orders` | `USER` | Convert active cart into a placed order + line items and clear cart |

---

## 🧪 Backend Testing in Insomnia (142 / 142 Passed)

All Spring Boot backend endpoints, database operations, and security rules were tested on `http://localhost:8080` using **Insomnia**, passing **142 / 142** tests in `6.02s`:

* **Authentication (`POST /register`, `POST /login`):** Tested user and admin registration/login, JWT token generation, and confirmed passwords are not exposed in backend responses.
* **Categories & Admin Security (`/categories`):** Tested public `GET` routes, `404 Not Found` handling, and restricted `POST`, `PUT`, and `DELETE` routes to `ADMIN` accounts only.
* **Product Search, Bug Fixes & Shopping Cart (`/products`, `/cart`):** Tested multi-filter SQL product searches, backend bug fixes, and persistent MySQL cart updates.

<img width="1938" height="1968" alt="Insomnia 142/142 Passing API Tests" src="https://github.com/user-attachments/assets/f43052aa-62ba-4393-8fc5-235d346c18cd" />

---

## 📂 Project Structure

```text
pokemart-capstone/
├── pokemart-api/                                       // Spring Boot backend repository
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── org/yearup/
│   │   │   │       ├── controllers/                    // REST API endpoints
│   │   │   │       ├── models/                         // Domain models & DTOs
│   │   │   │       ├── repository/                     // Data access / repository layer
│   │   │   │       ├── security/                       // JWT authentication & Spring Security config
│   │   │   │       ├── service/                        // Business logic & service layer
│   │   │   │       └── PokeMartApplication.java        // Spring Boot backend entry point
│   │   │   │
│   │   │   └── resources/
│   │   │       ├── static/
│   │   │       │   └── openapi.yaml                    // Hosted OpenAPI spec
│   │   │       ├── application.properties              // Server, MySQL & JWT configuration
│   │   │       ├── banner-videogamestore.txt           // Custom startup banner
│   │   │       └── banner.txt
│   │   │
│   │   └── test/                                       // JUnit unit & integration tests
│   │       ├── java/org/yearup/
│   │       │   ├── controllers/                        // Controller endpoint tests
│   │       │   ├── repository/                         // Repository data tests
│   │       │   └── service/                            // Service layer unit tests
│   │       └── resources/
│   │           ├── application.properties              // Test database configuration
│   │           ├── test-data.sql                       // Test schema script
│   │           └── test-insert-data.sql                // Seeded test fixtures
│   │
│   ├── database/
│   │   └── create_database_videogamestore.sql          // MySQL schema & 62-item catalog seed script
│   │
│   ├── board_issues.csv                                // Exported Kanban backlog items
│   ├── openapi.yaml                                    // OpenAPI REST specification
│   ├── pom.xml                                         // Maven dependencies
│   ├── PROJECT_BOARD.md                                // Project board documentation
│   └── README.md                                       // Backend documentation
│
└── pokemart-client/                                    // Companion frontend repository
    ├── css/
    │   ├── lib/                                        // Bootstrap stylesheets
    │   └── main.css                                    // Storefront, mascot & Gen 5 battle arena styles
    │
    ├── images/
    │   ├── products/                                   // 60+ game/gear assets, SVG fallbacks & photos.json
    │   └── logo.svg                                    // PokéMart brand logo
    │
    ├── js/
    │   ├── lib/                                        // Axios, Mustache, jQuery & Bootstrap
    │   ├── services/                                   // API & storefront gamification modules
    │   │   ├── avatar-service.js                       // 24-Pokémon Trainer avatar picker
    │   │   ├── battle-service.js                       // Store Boss Remsey turn-based battle engine
    │   │   ├── categories-service.js                   // Department & category API service
    │   │   ├── pikachu-cursor.js                       // Roaming 3-Pokémon capture squad
    │   │   ├── products-service.js                     // Catalog search, item-class sorting & price sliders
    │   │   ├── profile-service.js                      // Trainer shipping profile & order history
    │   │   ├── shoppingcart-service.js                 // Persistent cart, guest signup & autofilled checkout
    │   │   ├── sound-service.js                        // Web Audio API retro SFX & boss chiptune BGM
    │   │   ├── support-chat.js                         // Trainer Support FAQ assistant
    │   │   ├── trainer-throw.js                        // Peeking Trainer Pokéball add-to-bag animation
    │   │   └── user-service.js                         // JWT login, registration & session state
    │   │
    │   ├── application.js                              // Frontend bootstrap & view wiring
    │   ├── config.js                                   // Backend API base URL (http://localhost:8080)
    │   ├── filter.js                                   // Sidebar filter bindings
    │   └── template-builder.js                         // Mustache template renderer
    │
    ├── templates/                                      // Mustache HTML views (landing, home, cart, profile, auth, product)
    └── index.html                                      // Storefront entry point
```

---

## 🚀 Local Setup & Full-Stack Launch

1. **Initialize MySQL Database:** Open **MySQL Workbench** and run `database/create_database_videogamestore.sql` on port `3306`.
2. **Configure Credentials:** Update `spring.datasource.username` and `spring.datasource.password` in `src/main/resources/application.properties` inside **IntelliJ IDEA**.
3. **Run Backend:** Run `PokeMartApplication.java` in **IntelliJ IDEA** (`http://localhost:8080`) and test endpoints in **Insomnia**.
4. **Launch Companion Frontend:** Clone [`pokemart-client`](https://github.com/michaeltr1/pokemart-client), open it in **IntelliJ IDEA**, right-click `index.html`, and select **Open in → Browser**.

---

## 🧪 Running Unit Tests

Run all JUnit tests directly in **IntelliJ IDEA** (right-click `src/test/java` → **Run 'All Tests'**) or via Maven:

```bash
./mvnw test
```

---

## 👤 Author

**Michael Trevino**
* **GitHub:** [@michaeltr1](https://github.com/michaeltr1)
* **Frontend Storefront:** [github.com/michaeltr1/pokemart-client](https://github.com/michaeltr1/pokemart-client)
