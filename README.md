# Storefront Backend API

This is my backend API project for a fictional online storefront. It's built with Node, Express, and TypeScript and connects to a PostgreSQL database. Users can browse products, place orders, and the whole thing uses JWT tokens to keep secure routes locked down.

---

## What's in here

- RESTful API with Express + TypeScript
- PostgreSQL database with 4 tables (users, products, orders, order_products)
- bcrypt password hashing
- JWT authentication
- Database migrations with db-migrate
- Unit tests for every model action
- Integration tests for every endpoint using Jasmine + Supertest

---

## Environment Variables

The project uses a `.env` file that is NOT committed to git (it's in `.gitignore`). You'll need to create one yourself. Here's what it should look like:

```
POSTGRES_HOST=127.0.0.1
POSTGRES_DB=storefront_dev
POSTGRES_TEST_DB=storefront_test
POSTGRES_USER=storefront_user
POSTGRES_PASSWORD=password123
ENV=dev
BCRYPT_PASSWORD=my-secret-bcrypt-password
SALT_ROUNDS=10
TOKEN_SECRET=my-super-secret-jwt-token
```

Copy `.env.example` to `.env` and fill in your values. The `BCRYPT_PASSWORD` and `TOKEN_SECRET` can be any string you want — just keep them secret.

---

## Ports

| Service    | Port |
|------------|------|
| Node/Express API | **3000** |
| PostgreSQL database | **5432** (default) |

---

## Database Setup

### 1. Make sure PostgreSQL is running

If you installed it locally just make sure the service is running. On Mac with Homebrew:
```
brew services start postgresql
```

On Linux:
```
sudo service postgresql start
```

### 2. Create the databases and user

Connect to psql as a superuser and run these commands:

```sql
CREATE USER storefront_user WITH PASSWORD 'password123';
CREATE DATABASE storefront_dev;
CREATE DATABASE storefront_test;
GRANT ALL PRIVILEGES ON DATABASE storefront_dev TO storefront_user;
GRANT ALL PRIVILEGES ON DATABASE storefront_test TO storefront_user;
```

If you're using PostgreSQL 15+, you also need to grant schema privileges:
```sql
\c storefront_dev
GRANT ALL ON SCHEMA public TO storefront_user;
\c storefront_test
GRANT ALL ON SCHEMA public TO storefront_user;
```

### 3. Run the migrations

Once the databases are created, run the migrations to create the tables:

```
yarn db-migrate-up
```

This will create all four tables: `users`, `products`, `orders`, and `order_products`.

To roll back migrations:
```
yarn db-migrate-down
```

---

## Installing Packages

Make sure you have Node.js (v16 or higher) and yarn installed. Then from the project root:

```
yarn
```

This installs everything listed in `package.json`.

---

## Running the Server

To start the server in development with auto-reload on file changes:

```
yarn watch
```

To build and start normally:

```
yarn build
yarn start
```

The API will be running at `http://localhost:3000`.

---

## Running Tests

Tests run on the **test database** (`storefront_test`) automatically. The test script migrates up, runs Jasmine, then migrates down to clean up.

```
yarn test
```

Make sure `ENV=dev` is set in your `.env` — the test script handles switching to the test DB on its own via `db-migrate --env test`.

---

## How JWT Authentication Works

1. Create a user with `POST /users` — you'll get a JWT token back in the response
2. Use that token as a Bearer token in the Authorization header for protected routes:
   ```
   Authorization: Bearer <your_token_here>
   ```
3. You can also get a new token anytime with `POST /users/authenticate`

---

## Project Structure

```
storefront-backend/
├── migrations/               # db-migrate files
│   └── sqls/                 # raw SQL up/down files
├── src/
│   ├── handlers/             # Express route handlers
│   │   ├── users.ts
│   │   ├── products.ts
│   │   └── orders.ts
│   ├── middleware/
│   │   └── verifyAuthToken.ts
│   ├── models/               # database models (CRUD logic)
│   │   ├── user.ts
│   │   ├── product.ts
│   │   └── order.ts
│   ├── tests/
│   │   ├── helpers/
│   │   │   └── reporter.ts
│   │   ├── models/           # unit tests for models
│   │   └── endpoints/        # integration tests for routes
│   ├── database.ts           # PostgreSQL connection
│   └── server.ts             # Express app + entry point
├── .env.example
├── .gitignore
├── database.json             # db-migrate config
├── jasmine.json
├── package.json
├── REQUIREMENTS.md
└── tsconfig.json
```

---

## Quick API Reference

| Method | Endpoint                    | Auth? | What it does                        |
|--------|-----------------------------|-------|-------------------------------------|
| GET    | /products                   | No    | Get all products                    |
| GET    | /products/:id               | No    | Get one product                     |
| GET    | /products?category=x        | No    | Filter products by category         |
| GET    | /products/top               | No    | Top 5 most ordered products         |
| POST   | /products                   | Yes   | Create a product                    |
| PUT    | /products/:id               | Yes   | Update a product                    |
| DELETE | /products/:id               | Yes   | Delete a product                    |
| POST   | /users                      | No    | Register a new user (returns JWT)   |
| POST   | /users/authenticate         | No    | Login (returns JWT)                 |
| GET    | /users                      | Yes   | Get all users                       |
| GET    | /users/:id                  | Yes   | Get one user                        |
| PUT    | /users/:id                  | Yes   | Update a user                       |
| DELETE | /users/:id                  | Yes   | Delete a user                       |
| GET    | /orders                     | Yes   | Get all orders                      |
| GET    | /orders/:id                 | Yes   | Get one order                       |
| POST   | /orders                     | Yes   | Create an order                     |
| PUT    | /orders/:id                 | Yes   | Update an order                     |
| DELETE | /orders/:id                 | Yes   | Delete an order                     |
| GET    | /orders/current/:userId     | Yes   | Get user's active order             |
| GET    | /orders/completed/:userId   | Yes   | Get user's completed orders         |
| POST   | /orders/:id/products        | Yes   | Add a product to an order           |
| GET    | /orders/:id/products        | Yes   | Get all products in an order        |
