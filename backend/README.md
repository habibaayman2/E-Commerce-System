# Electra Back-End: Technical Documentation

**Course:** Web Programming, Fall 2026, Faculty of Computers and Data Science, Alexandria University

This document describes the server-side component of the Electra application. The complete project description, team information and screenshots are provided in the `README.md` file at the root of the repository.

## 1. Overview

The back-end is a REST API implemented with Node.js, Express 4 and Mongoose 8 on top of MongoDB. The entry point, `server.js`, is limited to wiring: it parses JSON bodies (limit 500 kilobytes), enables Cross-Origin Resource Sharing, mounts the route modules, serves the `frontend/` directory as static content, connects to the database, and registers the error-handling middleware.

## 2. Directory Structure

```
backend/
  server.js               Entry point
  data.js                 Seed data (24 products)
  seed.js                 Seeds the products collection
  seedWebsiteReviews.js   Seeds the website testimonials
  package.json
  models/
    Product.js  Order.js  Review.js  WebsiteReview.js  user.js  Contact.js
  routes/
    products.read.js  products.write.js  orders.js  reviews.js
    websiteReviews.js  auth.js  contact.js
  middleware/
    errorHandler.js
  tests/
    api/api.postman_collection.json
    CHECKLIST.md
  REVIEWS_API.md          Detailed specification of the review endpoints
```

## 3. Route Mounting

Route modules are registered in the `ROUTES` list in `server.js`. Each entry maps a mount path to a module. A new feature is added by creating a route module and appending one entry to this list.

| Mount path             | Module                    |
| ---------------------- | ------------------------- |
| `/api/products`        | `products.write`, `products.read` |
| `/api/orders`          | `orders`                  |
| `/api/contact`         | `contact`                 |
| `/api/auth`            | `auth`                    |
| `/api/website-reviews` | `websiteReviews`          |
| `/api`                 | `reviews`                 |

The middleware order is significant. The `notFound` handler is registered after all API routes and before the static file middleware, and `errorHandler` is registered last.

## 4. Error Handling

All errors are returned as JSON of the form `{ "message": "..." }`. Route modules forward unexpected errors with `next(err)`, and the central handler in `middleware/errorHandler.js` translates them as follows.

| Condition                                  | Status | Message                                  |
| ------------------------------------------ | ------ | ---------------------------------------- |
| Unknown route under `/api`                 | 404    | `Route not found`                        |
| Mongoose `ValidationError`                 | 400    | The field messages, joined               |
| Mongoose `CastError` (malformed id)        | 400    | `Invalid id`                             |
| Malformed JSON request body                | 400    | `Invalid JSON body`                      |
| Error carrying an explicit 4xx status      | 4xx    | The error message                        |
| Any other error                            | 500    | `Server error` (no stack trace disclosed) |

## 5. Environment Variables

A file named `.env` is required in this directory. It is excluded from version control and must not be committed.

| Variable    | Description                      | Example                                       |
| ----------- | -------------------------------- | --------------------------------------------- |
| `PORT`      | Port on which the server listens | `5000`                                        |
| `MONGO_URI` | MongoDB connection string        | `mongodb://127.0.0.1:27017/electronics-store` |

The server terminates with an explanatory message if `MONGO_URI` is not defined.

## 6. Scripts

| Command                       | Effect                                                         |
| ----------------------------- | -------------------------------------------------------------- |
| `npm install`                 | Installs all dependencies declared in `package.json`           |
| `npm run seed`                | Deletes existing products and inserts the 24 seed products     |
| `npm run dev`                 | Starts the server with `nodemon` (automatic restart)           |
| `npm start`                   | Starts the server with `node`                                  |
| `node seedWebsiteReviews.js`  | Inserts the website testimonials displayed on the landing page |

`npm install` should be repeated after every update of the repository, since new dependencies may have been introduced by other contributors.

## 7. API Summary

The complete endpoint table is given in the root `README.md`. A health-check endpoint, `GET /api/health`, returns `{ "status": "ok", "db": "connected" }` when the database connection is established.

The product list endpoint accepts the following optional query parameters, which may be combined.

| Parameter  | Meaning                                                              |
| ---------- | -------------------------------------------------------------------- |
| `category` | Case-insensitive match on the category                               |
| `search`   | Case-insensitive match on the product name                           |
| `minPrice` | Lower price bound                                                    |
| `maxPrice` | Upper price bound                                                    |
| `featured` | `true` or `false`                                                    |
| `sort`     | `newest` (default), `rating`, `price-asc` or `price-desc`            |
| `limit`    | Maximum number of results                                            |

## 8. Testing

The API is verified by the Postman collection in `tests/api/`, which contains 59 requests in five ordered groups. The collection is self-contained and removes the data it creates. It may be executed in the Postman Collection Runner or from the command line:

```bash
npx newman run tests/api/api.postman_collection.json
```

Prerequisites: a running MongoDB instance, a local `.env` file, `npm run seed` completed, and the server running on port 5000. The expected result of each request and the recorded outcomes are documented in `tests/CHECKLIST.md`.

When a feature is added, the corresponding requests should be added to the matching group of the collection, error cases to the "Error cases" group, cleanup requests to the "Cleanup" group, and a row to the checklist. New tests should create their own data so that they cannot pass on an empty result.
