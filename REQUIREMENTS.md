# API Requirements

The company stakeholders want to create an online storefront to showcase their great product ideas. Users need to be able to browse an index of all products, see the specifics of a single product, and add products to an order that they can view in a cart page. In addition, the API needs to make sure that certain endpoints are only accessible by logged in users.

---

## API Endpoints

### Products

| Method | Endpoint                   | Auth Required | Description                             |
|--------|----------------------------|---------------|-----------------------------------------|
| GET    | `/products`                | No            | Return all products                     |
| GET    | `/products/:id`            | No            | Return a single product by ID           |
| POST   | `/products`                | Yes (JWT)     | Create a new product                    |
| PUT    | `/products/:id`            | Yes (JWT)     | Update an existing product              |
| DELETE | `/products/:id`            | Yes (JWT)     | Delete a product                        |
| GET    | `/products?category=<cat>` | No            | Return products filtered by category    |
| GET    | `/products/top`            | No            | Return the 5 most commonly ordered items|

### Users

| Method | Endpoint                | Auth Required | Description                               |
|--------|-------------------------|---------------|-------------------------------------------|
| GET    | `/users`                | Yes (JWT)     | Return all users                          |
| GET    | `/users/:id`            | Yes (JWT)     | Return a single user by ID                |
| POST   | `/users`                | No            | Create (register) a new user, returns JWT |
| PUT    | `/users/:id`            | Yes (JWT)     | Update user information                   |
| DELETE | `/users/:id`            | Yes (JWT)     | Delete a user                             |
| POST   | `/users/authenticate`   | No            | Authenticate a user, returns JWT          |

### Orders

| Method | Endpoint                       | Auth Required | Description                              |
|--------|--------------------------------|---------------|------------------------------------------|
| GET    | `/orders`                      | Yes (JWT)     | Return all orders                        |
| GET    | `/orders/:id`                  | Yes (JWT)     | Return a single order by ID              |
| POST   | `/orders`                      | Yes (JWT)     | Create a new order                       |
| PUT    | `/orders/:id`                  | Yes (JWT)     | Update an order (e.g. mark complete)     |
| DELETE | `/orders/:id`                  | Yes (JWT)     | Delete an order                          |
| GET    | `/orders/current/:userId`      | Yes (JWT)     | Get the active order for a user          |
| GET    | `/orders/completed/:userId`    | Yes (JWT)     | Get all completed orders for a user      |
| POST   | `/orders/:id/products`         | Yes (JWT)     | Add a product to an order               |
| GET    | `/orders/:id/products`         | Yes (JWT)     | Get all products in an order             |

---

## Data Shapes

### Product

```
products
  id        SERIAL PRIMARY KEY
  name      VARCHAR(150) NOT NULL
  price     NUMERIC(10, 2) NOT NULL
  category  VARCHAR(100)
```

### User

```
users
  id          SERIAL PRIMARY KEY
  first_name  VARCHAR(100) NOT NULL
  last_name   VARCHAR(100) NOT NULL
  password    VARCHAR(255) NOT NULL   -- bcrypt hashed
```

### Order

```
orders
  id       SERIAL PRIMARY KEY
  status   VARCHAR(20) NOT NULL  CHECK (status IN ('active', 'complete'))
  user_id  INTEGER NOT NULL  REFERENCES users(id) ON DELETE CASCADE
```

### Order-Products (join table)

```
order_products
  id          SERIAL PRIMARY KEY
  quantity    INTEGER NOT NULL
  order_id    INTEGER NOT NULL  REFERENCES orders(id) ON DELETE CASCADE
  product_id  INTEGER NOT NULL  REFERENCES products(id) ON DELETE CASCADE
```

---

## Database Schema Diagram

```
users ────────────────── orders ──────────────── order_products ── products
  id (PK)                 id (PK)                 id (PK)            id (PK)
  first_name              status                  quantity           name
  last_name               user_id (FK → users)    order_id (FK)      price
  password                                        product_id (FK)    category
```

- One **user** can have many **orders**
- One **order** can contain many **products** through **order_products**
- One **product** can appear in many **orders** through **order_products**
