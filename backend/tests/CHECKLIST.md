
# API Test Checklist

**Base URL:** `http://localhost:5000/api` &nbsp;|&nbsp; **Collection:** `tests/api/api.postman_collection.json` &nbsp;|&nbsp; **Coordinator:** Member 5

## How to run

1. `cd backend && npm install && npm run seed && npm run dev` (must print `MongoDB connected`).
2. Import the collection into Postman and open the **Collection Runner**.
3. Run all folders **in order** (1 Products, 2 Orders, 3 Error cases, 4 Cleanup). Requests share the `productId` / `orderId` variables, so do not reorder them.
4. Or run in the terminal: `npx newman run tests/api/api.postman_collection.json`.
5. Fill the **Result** column (PASS / FAIL + note) and send every FAIL to the file owner.

**Owner key:** 2 = `Product.js` / `products.read.js`, 3 = `products.write.js`, 4 = `Order.js` / `orders.js`, 5 = `errorHandler.js`, 1 = `server.js`.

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

### 3. Error cases

| # | Request | Method | URL | Expected | Owner | Result |
|---|---|---|---|---|---|---|
| 14 | ERR bad id: GET product | GET | `/products/123` | **400** | 2 | |
| 15 | ERR bad id: PUT product | PUT | `/products/123` | **400** | 3 | |
| 16 | ERR bad id: DELETE product | DELETE | `/products/123` | **400** | 3 | |
| 17 | ERR unknown id: GET product | GET | `/products/{{unknownId}}` | **404** | 2 | |
| 18 | ERR unknown id: PUT product | PUT | `/products/{{unknownId}}` | **404** | 3 | |
| 19 | ERR unknown id: DELETE product | DELETE | `/products/{{unknownId}}` | **404** | 3 | |
| 20 | ERR missing field: product without name | POST | `/products` | **400** | 3 | |
| 21 | ERR missing field: product without price | POST | `/products` | **400** | 3 | |
| 22 | ERR negative price | POST | `/products` | **400** | 3 | |
| 23 | ERR rating above 5 | POST | `/products` | **400** | 3 | |
| 24 | ERR malformed JSON body | POST | `/products` | **400** | 5 (middleware) | |
| 25 | ERR order bad email | POST | `/orders` | **400** | 4 | |
| 26 | ERR order missing email | POST | `/orders` | **400** | 4 | |
| 27 | ERR order missing customerName | POST | `/orders` | **400** | 4 | |
| 28 | ERR order missing phone | POST | `/orders` | **400** | 4 | |
| 29 | ERR order missing address | POST | `/orders` | **400** | 4 | |
| 30 | ERR order empty items | POST | `/orders` | **400** | 4 | |
| 31 | ERR order missing total | POST | `/orders` | **400** | 4 | |
| 32 | ERR unknown route | GET | `/this-route-does-not-exist` | **404** | 5 (middleware) | |

### 4. Cleanup

| # | Request | Method | URL | Expected | Owner | Result |
|---|---|---|---|---|---|---|
| 33 | DELETE product | DELETE | `/products/{{productId}}` | **200** | 3 | |
| 34 | GET deleted product -> 404 | GET | `/products/{{productId}}` | **404** | 2 | |
| 35 | DELETE deleted product -> 404 | DELETE | `/products/{{productId}}` | **404** | 3 | |

## Error-shape rule

Every 4xx/5xx response must be JSON `{ "message": "..." }` — checked automatically by the collection's test scripts. 404 for an unknown route must be exactly `Route not found`; a malformed id must be exactly `Invalid id`.

## Persistence checks (manual)

| Check | Steps | Expected | Owner | Result |
|---|---|---|---|---|
| Products survive restart | Create a product via `manage.html`, stop the server (Ctrl+C), `npm run dev`, reload the page | Product still listed | 10 / 3 | |
| Orders survive restart | Submit an order via `order.html`, restart the server, `GET /api/orders` | Order still returned | 4 | |
| Seed is idempotent | Run `npm run seed` twice, `GET /api/products` | Same count both times (12+), no duplicates | 6 | |

## Integration failures log

| # | Request | Expected | Actual | File to fix | Owner | Status |
|---|---|---|---|---|---|---|
| | | | | | | |

## Known dependencies (check before the run)

- `backend/models/Product.js` and `backend/routes/products.read.js` must exist (Member 2), otherwise every product request fails.
- `backend/seed.js` and `backend/data.js` must exist (Member 6) for `npm run seed`.
- `server.js` (Member 1) must mount `notFound` and `errorHandler` from `middleware/errorHandler.js`; until then the unknown-route request returns `API route not found` instead of `Route not found`.
- Order bodies must have `total` equal to the sum of `price × quantity` (enforced by `models/Order.js`).
