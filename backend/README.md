# Electra — Electronics E-Commerce System

## About the project

Electra is an online electronics store built for the **Web Programming** course (Fall 2026, Faculty of Computers and Data Science, Alexandria University).

- **Phase 1** — the front-end: a landing page matching the Figma design (light and dark modes) plus product, cart, checkout, login/register and about pages.
- **Phase 2** — a back-end with **Node.js, Express and MongoDB**. Products are stored in a `products` collection (the main collection the shop displays) and visitors create documents in an `orders` collection. The pages fetch their data from the API so that it persists after a server restart.

## Team members

> **TODO:** the project files contain no team roster. Each row below must be filled in by the team with real data. Do not leave placeholders in the final submission.

| Full name                   | Student ID | Main contribution                                                                     |
| --------------------------- | ---------- | ------------------------------------------------------------------------------------- |
| TODO: Member 1 full name    | TODO: ID   | Server core and integration setup (`package.json`, `server.js`, `.env.example`) |
| TODO: Member 2 full name    | TODO: ID   | Product model and read routes                                                         |
| TODO: Member 3 full name    | TODO: ID   | Product write routes                                                                  |
| TODO: Member 4 full name    | TODO: ID   | Orders backend                                                                        |
| TODO: Member 5 full name    | TODO: ID   | Error handling and API test coordination                                              |
| Ahmed Osama Hassanien Daoud | 2401245963 | Seed data (`data.js`, `seed.js`), README, Orders display                          |
| TODO: Member 7 full name    | TODO: ID   | Landing page and order form                                                           |
| Mohamed Elkhamaty           | 2401245907 | Product listing page                                                                  |
| TODO: Member 9 full name    | TODO: ID   | Product details page                                                                  |
| TODO: Member 10 full name   | TODO: ID   | Product management page                                                               |

## Tech stack

**Front-end**

- HTML5, CSS3 (CSS custom properties, light and dark themes), vanilla JavaScript (`fetch()`)
- Google Fonts (Manrope, Playfair Display, and others)

**Back-end**

- Node.js and Express 4
- MongoDB with Mongoose 8
- `cors`, `dotenv`, `nodemon`

## Project structure

```
backend/
  server.js            Express app, CORS, serves frontend/, mounts routes
  data.js              Seed data (products)
  seed.js              Seed script
  models/              Product.js, Order.js
  routes/              products.read.js, products.write.js, orders.js
  middleware/          errorHandler.js
  tests/               Postman collection and checklist
  package.json
frontend/
  index.html           Landing page
  pages/               Product, cart, account, and read-only Orders pages
  css/  js/  assets/
```

## Prerequisites

- [Node.js](https://nodejs.org/) (LTS version recommended) with npm
- [MongoDB](https://www.mongodb.com/try/download/community) running locally, or a MongoDB Atlas connection string

## Environment variables

Create a file named `.env` inside `backend/` (it is ignored by Git and must never be committed):

| Variable      | Description                | Example                                         |
| ------------- | -------------------------- | ----------------------------------------------- |
| `PORT`      | Port the server listens on | `5000`                                        |
| `MONGO_URI` | MongoDB connection string  | `mongodb://127.0.0.1:27017/electronics-store` |

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/electronics-store
```

> Keep the real `backend/.env` local and never commit it. The team should retain a safe `backend/.env.example` template in Git; the current root `.gitignore` pattern `.env.*` also ignores `.env.example`, so Member 1 must add an exception (`!.env.example`) or narrow that ignore rule before the final push.

## How to run

Run these commands in order from the `backend/` folder:

```bash
cd backend
npm install
npm run seed
npm run dev
```

1. `npm install` installs the dependencies.
2. `npm run seed` deletes existing products and inserts the seed data from `data.js` (24 products in 6 categories). It can be run repeatedly without creating duplicates.
3. `npm run dev` starts the server with nodemon on `http://localhost:5000`.

The server also serves the `frontend/` folder, so the site is available at `http://localhost:5000`.

The read-only Orders view is at `http://localhost:5000/pages/orders.html`.

## API routes

Base URL: `http://localhost:5000/api`

Errors use the shape `{ "message": "..." }` with status `400` or `404`. `POST` returns `201`.

| Method | Endpoint              | Purpose                                                                                                          |
| ------ | --------------------- | ---------------------------------------------------------------------------------------------------------------- |
| GET    | `/api/products`     | List products (filters: `category`, `search`, `minPrice`, `maxPrice`, `featured`, `sort`, `limit`) |
| GET    | `/api/products/:id` | Get one product (`400` for a malformed id, `404` if not found)                                               |
| POST   | `/api/products`     | Create a product (validates required fields, returns `201`)                                                    |
| PUT    | `/api/products/:id` | Update a product                                                                                                 |
| DELETE | `/api/products/:id` | Delete a product (returns `{ "message": "Deleted" }`)                                                          |
| GET    | `/api/orders`       | List all orders, newest first                                                                                    |
| POST   | `/api/orders`       | Create an order (validates required fields, email format and non-empty items, returns `201`)                   |

The server also exposes `GET /api/health`, a status check that reports the database connection state.

### Data models

- **Product** (`products`): `name`*, `description`*, `price`* (min 0), `category`*, `stock` (default 0), `image`, `rating` (0–5), `featured` (default false), `createdAt`.
- **Order** (`orders`): `customerName`*, `email`*, `phone`*, `address`*, `items`* (`[{ productId, name, price, quantity }]`), `total`*, `status` (default `pending`), `createdAt`.

(\* = required)

## Screenshots

> **Pending team input:** screenshots must be captured from the running, integrated application by the relevant page owners and added to a `screenshots/` folder. They are not included in this M6 handoff because the integrated pages/server have not yet been supplied for a verified capture. Replace each placeholder below with an image link, e.g. `![Landing page, light](screenshots/landing-light.png)`.

| Page            | Light mode           | Dark mode            |
| --------------- | -------------------- | -------------------- |
| Landing page    | TODO: add screenshot | TODO: add screenshot |
| Product listing | TODO: add screenshot | TODO: add screenshot |
| Product details | TODO: add screenshot | TODO: add screenshot |
| Order form      | TODO: add screenshot | TODO: add screenshot |
| Manage products | TODO: add screenshot | TODO: add screenshot |
| Orders          | TODO: add screenshot | TODO: add screenshot |
