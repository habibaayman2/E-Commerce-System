# API Test Checklist

**Base URL:** `http://localhost:5000/api` | **Collection:** `tests/api/api.postman_collection.json` | **Coordinator:** Member 5

**Last integration run:** Day 2 (15 Dec 2026), real Express server + real MongoDB, seeded database, run twice in a row. **59/59 requests PASS, 143 assertions, 0 failures.**

## How to run

1. Create `backend/.env` locally (never commit it) with `PORT` and `MONGO_URI`, and make sure MongoDB is running.
2. `cd backend && npm install && npm run seed && npm run dev` (must print `MongoDB connected`).
3. Import the collection into Postman and open the **Collection Runner**.
4. Run all folders **in order** (1 Products, 2 Orders, 3 Reviews, 4 Error cases, 5 Cleanup). Requests share the `productId`, `orderId` and `reviewId` variables, so do not reorder them.
5. Or run in the terminal from `backend/`: `npx newman run tests/api/api.postman_collection.json`.
6. Update the **Result** column (PASS / FAIL + note) and send every FAIL to the file owner.

The collection is self-contained: it creates its own test product (category `PostmanTest`), tests every filter against it, and deletes it in the Cleanup folder. The only thing it needs from the seed is the first request (12+ products, 4+ categories, 4+ featured).

**Owner key:** 2 = `Product.js` / `products.read.js`, 3 = `products.write.js`, 4 = `Order.js` / `orders.js`, 6 = `seed.js` / `data.js`, R = `Review.js` / `reviews.js` (reviews owner), 1 = `server.js`, 5 = `errorHandler.js`.

## Requests and expected status codes

### 1. Products

| # | Request | Method | URL | Expected | Owner | Result |
|---|---|---|---|---|---|---|
| 1 | GET seed data: 12+ products, 4+ categories, 4+ featured | GET | `/products` | **200** | 6 | PASS |
| 2 | POST create product | POST | `/products` | **201** | 3 | PASS |
| 3 | GET all products | GET | `/products` | **200** | 2 | PASS |
| 4 | GET product by id | GET | `/products/{{productId}}` | **200** | 2 | PASS |
| 5 | GET filter: category | GET | `/products?category={{category}}` | **200** | 2 | PASS |
| 6 | GET filter: search (case-insensitive) | GET | `/products?search=postmanzeta` | **200** | 2 | PASS |
| 7 | GET filter: minPrice + maxPrice | GET | `/products?minPrice=100&maxPrice=200` | **200** | 2 | PASS |
| 8 | GET filter: featured=true | GET | `/products?featured=true` | **200** | 2 | PASS |
| 9 | GET filter: sort=newest&limit=8 | GET | `/products?sort=newest&limit=8` | **200** | 2 | PASS |
| 10 | GET filter: sort=rating&limit=4 | GET | `/products?sort=rating&limit=4` | **200** | 2 | PASS |
| 11 | GET filter: sort=price-asc | GET | `/products?sort=price-asc` | **200** | 2 | PASS |
| 12 | GET filters combined | GET | `/products?category={{category}}&search=postmanzeta&minPrice=100&maxPrice=200&featured=true&sort=price-asc&limit=5` | **200** | 2 | PASS |
| 13 | PUT update product | PUT | `/products/{{productId}}` | **200** | 3 | PASS |
| 14 | GET product after update | GET | `/products/{{productId}}` | **200** | 2 | PASS |

### 2. Orders

| # | Request | Method | URL | Expected | Owner | Result |
|---|---|---|---|---|---|---|
| 15 | POST create order | POST | `/orders` | **201** | 4 | PASS |
| 16 | GET all orders (newest first) | GET | `/orders` | **200** | 4 | PASS |

### 3. Reviews

| # | Request | Method | URL | Expected | Owner | Result |
|---|---|---|---|---|---|---|
| 17 | POST create review | POST | `/products/{{productId}}/reviews` | **201** | R | PASS |
| 18 | GET reviews of a product | GET | `/products/{{productId}}/reviews?page=1&limit=10` | **200** | R | PASS |
| 19 | GET review by id | GET | `/reviews/{{reviewId}}` | **200** | R | PASS |
| 20 | PUT update review | PUT | `/reviews/{{reviewId}}` | **200** | R | PASS |

### 4. Error cases

| # | Request | Method | URL | Expected | Owner | Result |
|---|---|---|---|---|---|---|
| 21 | ERR bad id: GET product | GET | `/products/123` | **400** | 2 | PASS |
| 22 | ERR bad id: PUT product | PUT | `/products/123` | **400** | 3 | PASS |
| 23 | ERR bad id: DELETE product | DELETE | `/products/123` | **400** | 3 | PASS |
| 24 | ERR unknown id: GET product | GET | `/products/{{unknownId}}` | **404** | 2 | PASS |
| 25 | ERR unknown id: PUT product | PUT | `/products/{{unknownId}}` | **404** | 3 | PASS |
| 26 | ERR unknown id: DELETE product | DELETE | `/products/{{unknownId}}` | **404** | 3 | PASS |
| 27 | ERR missing field: product without name | POST | `/products` | **400** | 3 | PASS |
| 28 | ERR missing field: product without price | POST | `/products` | **400** | 3 | PASS |
| 29 | ERR negative price | POST | `/products` | **400** | 3 | PASS |
| 30 | ERR rating above 5 | POST | `/products` | **400** | 3 | PASS |
| 31 | ERR malformed JSON body | POST | `/products` | **400** | 5 / 1 | PASS |
| 32 | ERR bad filter value: minPrice=abc | GET | `/products?minPrice=abc` | **400** | 2 | PASS |
| 33 | ERR order bad email | POST | `/orders` | **400** | 4 | PASS |
| 34 | ERR order missing email | POST | `/orders` | **400** | 4 | PASS |
| 35 | ERR order missing customerName | POST | `/orders` | **400** | 4 | PASS |
| 36 | ERR order missing phone | POST | `/orders` | **400** | 4 | PASS |
| 37 | ERR order missing address | POST | `/orders` | **400** | 4 | PASS |
| 38 | ERR order empty items | POST | `/orders` | **400** | 4 | PASS |
| 39 | ERR order missing total | POST | `/orders` | **400** | 4 | PASS |
| 40 | ERR review missing customerName | POST | `/products/{{productId}}/reviews` | **400** | R | PASS |
| 41 | ERR review missing rating | POST | `/products/{{productId}}/reviews` | **400** | R | PASS |
| 42 | ERR review missing comment | POST | `/products/{{productId}}/reviews` | **400** | R | PASS |
| 43 | ERR review rating above 5 | POST | `/products/{{productId}}/reviews` | **400** | R | PASS |
| 44 | ERR review rating not a whole number | POST | `/products/{{productId}}/reviews` | **400** | R | PASS |
| 45 | ERR review bad email | POST | `/products/{{productId}}/reviews` | **400** | R | PASS |
| 46 | ERR review comment too short | POST | `/products/{{productId}}/reviews` | **400** | R | PASS |
| 47 | ERR review bad id: GET | GET | `/reviews/123` | **400** | R | PASS |
| 48 | ERR review bad id: PUT | PUT | `/reviews/123` | **400** | R | PASS |
| 49 | ERR review bad id: DELETE | DELETE | `/reviews/123` | **400** | R | PASS |
| 50 | ERR review unknown id: GET | GET | `/reviews/{{unknownId}}` | **404** | R | PASS |
| 51 | ERR review unknown id: PUT | PUT | `/reviews/{{unknownId}}` | **404** | R | PASS |
| 52 | ERR review unknown id: DELETE | DELETE | `/reviews/{{unknownId}}` | **404** | R | PASS |
| 53 | ERR review PUT with empty body | PUT | `/reviews/{{reviewId}}` | **400** | R | PASS |
| 54 | ERR unknown route | GET | `/this-route-does-not-exist` | **404** | 5 / 1 | PASS |

### 5. Cleanup

| # | Request | Method | URL | Expected | Owner | Result |
|---|---|---|---|---|---|---|
| 55 | DELETE review | DELETE | `/reviews/{{reviewId}}` | **200** | R | PASS |
| 56 | GET deleted review -> 404 | GET | `/reviews/{{reviewId}}` | **404** | R | PASS |
| 57 | DELETE product | DELETE | `/products/{{productId}}` | **200** | 3 | PASS |
| 58 | GET deleted product -> 404 | GET | `/products/{{productId}}` | **404** | 2 | PASS |
| 59 | DELETE deleted product -> 404 | DELETE | `/products/{{productId}}` | **404** | 3 | PASS |

## Error-shape rule

Every 4xx/5xx response must be JSON `{ "message": "..." }`, checked automatically by the collection's test scripts. An unknown route must return exactly `Route not found`; a malformed product id must return exactly `Invalid id`.

## Persistence checks (verified on the real database)

| Check | Steps | Expected | Owner | Result |
|---|---|---|---|---|
| Products survive restart | `POST` a product, stop the server, start it again, `GET /api/products/:id` | 200, product returned | 3 / 10 | PASS |
| Orders survive restart | `POST` an order, restart the server, `GET /api/orders` | Order still listed | 4 | PASS |
| Reviews survive restart | `POST` a review, restart the server, `GET /api/reviews/:id` | 200, review returned | R | PASS |
| Seed is idempotent | Run `npm run seed` twice | `Inserted 24 products` both times, no duplicates (spec: 12+) | 6 | PASS |

## Integration failures log

No failing requests in the final run, so nothing is currently assigned to another owner. Issues found and closed during Day 2:

| # | Request | Expected | Actual | File to fix | Owner | Status |
|---|---|---|---|---|---|---|
| 1 | Category and search filter tests | Tests prove the filter returns matching products | Earlier version used `Audio` / `HEAD`, which return 0 items on the seeded data (categories are lowercase, e.g. `headphones`), so the tests passed on an empty list | `tests/api/api.postman_collection.json` | 5 | Fixed: the collection now creates its own product and asserts it appears in every filter result |
| 2 | Reviews routes | 201 / 200 | 404 `Route not found` while `routes/reviews.js` was not mounted | `server.js` | 1 | Fixed: mounted in `ROUTES`, all review requests PASS |

## Known dependencies (check before the run)

- `seed.js` and `data.js` (Member 6) must exist and `npm run seed` must have been run, or the first request fails.
- Order bodies must have `total` equal to the sum of `price x quantity` (enforced by `models/Order.js`).
- Adding a new feature? Add its requests to the matching Postman folder, its error cases to **4. Error cases**, its cleanup to **5. Cleanup**, and a row here. Make the new tests create their own data so they never pass on an empty result.
