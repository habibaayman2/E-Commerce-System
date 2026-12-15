# API Test Checklist

**Base URL:** `http://localhost:5000/api` | **Collection:** `tests/api/api.postman_collection.json` | **Coordinator:** Member 5

## How to run

1. Create `backend/.env` locally (never commit it) with `PORT` and `MONGO_URI`, and make sure MongoDB is running.
2. `cd backend && npm install && npm run seed && npm run dev` (must print `MongoDB connected`).
3. Import the collection into Postman and open the **Collection Runner**.
4. Run all folders **in order** (1 Products, 2 Orders, 3 Reviews, 4 Error cases, 5 Cleanup). Requests share the `productId`, `orderId` and `reviewId` variables, so do not reorder them.
5. Or run in the terminal from `backend/`: `npx newman run tests/api/api.postman_collection.json`.
6. Fill the **Result** column (PASS / FAIL + note) and send every FAIL to the file owner.

**Owner key:** 2 = `Product.js` / `products.read.js`, 3 = `products.write.js`, 4 = `Order.js` / `orders.js`, R = `Review.js` / `reviews.js` (reviews owner), 1 = `server.js`, 5 = `errorHandler.js`.

## Requests and expected status codes

### 1. Products

| # | Request | Method | URL | Expected | Owner | Result |
|---|---|---|---|---|---|---|
| 1 | GET all products | GET | `/products` | **200** | 2 | |
| 2 | GET filter: category | GET | `/products?category=Audio` | **200** | 2 | |
| 3 | GET filter: search (case-insensitive) | GET | `/products?search=HEAD` | **200** | 2 | |
| 4 | GET filter: minPrice + maxPrice | GET | `/products?minPrice=50&maxPrice=500` | **200** | 2 | |
| 5 | GET filter: featured=true | GET | `/products?featured=true` | **200** | 2 | |
| 6 | GET filter: sort=newest&limit=8 | GET | `/products?sort=newest&limit=8` | **200** | 2 | |
| 7 | GET filter: sort=rating&limit=4 | GET | `/products?sort=rating&limit=4` | **200** | 2 | |
| 8 | GET filters combined | GET | `/products?category=Audio&minPrice=50&maxPrice=500&sort=rating&limit=5` | **200** | 2 | |
| 9 | POST create product | POST | `/products` | **201** | 3 | |
| 10 | GET product by id | GET | `/products/{{productId}}` | **200** | 2 | |
| 11 | PUT update product | PUT | `/products/{{productId}}` | **200** | 3 | |

### 2. Orders

| # | Request | Method | URL | Expected | Owner | Result |
|---|---|---|---|---|---|---|
| 12 | POST create order | POST | `/orders` | **201** | 4 | |
| 13 | GET all orders (newest first) | GET | `/orders` | **200** | 4 | |

### 3. Reviews

| # | Request | Method | URL | Expected | Owner | Result |
|---|---|---|---|---|---|---|
| 14 | POST create review | POST | `/products/{{productId}}/reviews` | **201** | R | |
| 15 | GET reviews of a product | GET | `/products/{{productId}}/reviews?page=1&limit=10` | **200** | R | |
| 16 | GET review by id | GET | `/reviews/{{reviewId}}` | **200** | R | |
| 17 | PUT update review | PUT | `/reviews/{{reviewId}}` | **200** | R | |

### 4. Error cases

| # | Request | Method | URL | Expected | Owner | Result |
|---|---|---|---|---|---|---|
| 18 | ERR bad id: GET product | GET | `/products/123` | **400** | 2 | |
| 19 | ERR bad id: PUT product | PUT | `/products/123` | **400** | 3 | |
| 20 | ERR bad id: DELETE product | DELETE | `/products/123` | **400** | 3 | |
| 21 | ERR unknown id: GET product | GET | `/products/{{unknownId}}` | **404** | 2 | |
| 22 | ERR unknown id: PUT product | PUT | `/products/{{unknownId}}` | **404** | 3 | |
| 23 | ERR unknown id: DELETE product | DELETE | `/products/{{unknownId}}` | **404** | 3 | |
| 24 | ERR missing field: product without name | POST | `/products` | **400** | 3 | |
| 25 | ERR missing field: product without price | POST | `/products` | **400** | 3 | |
| 26 | ERR negative price | POST | `/products` | **400** | 3 | |
| 27 | ERR rating above 5 | POST | `/products` | **400** | 3 | |
| 28 | ERR malformed JSON body | POST | `/products` | **400** | 5 / 1 | |
| 29 | ERR order bad email | POST | `/orders` | **400** | 4 | |
| 30 | ERR order missing email | POST | `/orders` | **400** | 4 | |
| 31 | ERR order missing customerName | POST | `/orders` | **400** | 4 | |
| 32 | ERR order missing phone | POST | `/orders` | **400** | 4 | |
| 33 | ERR order missing address | POST | `/orders` | **400** | 4 | |
| 34 | ERR order empty items | POST | `/orders` | **400** | 4 | |
| 35 | ERR order missing total | POST | `/orders` | **400** | 4 | |
| 36 | ERR unknown route | GET | `/this-route-does-not-exist` | **404** | 5 / 1 | |
| 37 | ERR review missing customerName | POST | `/products/{{productId}}/reviews` | **400** | R | |
| 38 | ERR review missing rating | POST | `/products/{{productId}}/reviews` | **400** | R | |
| 39 | ERR review missing comment | POST | `/products/{{productId}}/reviews` | **400** | R | |
| 40 | ERR review rating above 5 | POST | `/products/{{productId}}/reviews` | **400** | R | |
| 41 | ERR review rating not a whole number | POST | `/products/{{productId}}/reviews` | **400** | R | |
| 42 | ERR review bad email | POST | `/products/{{productId}}/reviews` | **400** | R | |
| 43 | ERR review comment too short | POST | `/products/{{productId}}/reviews` | **400** | R | |
| 44 | ERR review bad id: GET | GET | `/reviews/123` | **400** | R | |
| 45 | ERR review bad id: PUT | PUT | `/reviews/123` | **400** | R | |
| 46 | ERR review bad id: DELETE | DELETE | `/reviews/123` | **400** | R | |
| 47 | ERR review unknown id: GET | GET | `/reviews/{{unknownId}}` | **404** | R | |
| 48 | ERR review unknown id: PUT | PUT | `/reviews/{{unknownId}}` | **404** | R | |
| 49 | ERR review unknown id: DELETE | DELETE | `/reviews/{{unknownId}}` | **404** | R | |
| 50 | ERR review PUT with empty body | PUT | `/reviews/{{reviewId}}` | **400** | R | |

### 5. Cleanup

| # | Request | Method | URL | Expected | Owner | Result |
|---|---|---|---|---|---|---|
| 51 | DELETE review | DELETE | `/reviews/{{reviewId}}` | **200** | R | |
| 52 | GET deleted review -> 404 | GET | `/reviews/{{reviewId}}` | **404** | R | |
| 53 | DELETE product | DELETE | `/products/{{productId}}` | **200** | 3 | |
| 54 | GET deleted product -> 404 | GET | `/products/{{productId}}` | **404** | 2 | |
| 55 | DELETE deleted product -> 404 | DELETE | `/products/{{productId}}` | **404** | 3 | |

## Error-shape rule

Every 4xx/5xx response must be JSON `{ "message": "..." }`, checked automatically by the collection's test scripts. An unknown route must return exactly `Route not found`; a malformed product id must return exactly `Invalid id`.

## Persistence checks (manual)

| Check | Steps | Expected | Owner | Result |
|---|---|---|---|---|
| Products survive restart | Create a product via `manage.html`, stop the server (Ctrl+C), `npm run dev`, reload the page | Product still listed | 10 / 3 | |
| Orders survive restart | Submit an order via `order.html`, restart the server, `GET /api/orders` | Order still returned | 4 | |
| Reviews survive restart | `POST` a review, restart the server, `GET /api/products/:id/reviews` | Review still returned | R | |
| Seed is idempotent | Run `npm run seed` twice, `GET /api/products` | Same count both times (12+), no duplicates | 6 | |

## Integration failures log

| # | Request | Expected | Actual | File to fix | Owner | Status |
|---|---|---|---|---|---|---|
| | | | | | | |

## Known dependencies (check before the run)

- `routes/products.read.js` (Member 2) must exist, or every `GET /products` request fails.
- `seed.js` and `data.js` (Member 6) must exist for `npm run seed`.
- `server.js` (Member 1) must mount `routes/reviews.js` with `["/api", "./routes/reviews"]` in `ROUTES`, or every review request returns 404.
- Order bodies must have `total` equal to the sum of `price x quantity` (enforced by `models/Order.js`).
- Adding a new feature? Add its requests to the matching Postman folder, its error cases to **4. Error cases**, its cleanup to **5. Cleanup**, and a row here.
