
# Electra: An Electronics E-Commerce Web Application

**Course:** Web Programming, Fall 2026
**Institution:** Faculty of Computers and Data Science, Alexandria University
**Deliverables:** Phase 1 (front-end) and Phase 2 (back-end and integration)

---

## Abstract

Electra is a full-stack electronics retail web application developed as the term project for the Web Programming course. The system allows visitors to browse a catalogue of consumer electronics, inspect individual products, read and submit reviews, place orders, register an account, and contact the store. Phase 1 delivered the client-side interface, which implements the supplied Figma design in light and dark colour schemes. Phase 2 introduces a server-side application built with Node.js, Express and MongoDB, and connects the existing pages to it through a REST API so that data persists across server restarts.

## 1. Introduction

### 1.1 Objectives

1. Implement a responsive, theme-aware user interface in HTML5, CSS3 and vanilla JavaScript.
2. Design a document database containing a main collection that the application displays (products) and secondary collections that visitors create (orders, reviews and others).
3. Expose the data through a REST API that supports filtering, validation and consistent error reporting.
4. Connect the interface to the API with the `fetch()` function, without hard-coding application data in HTML or JavaScript.
5. Verify the API with an automated, repeatable test collection.

### 1.2 Scope

The project uses only Node.js, Express and MongoDB for the server side. No third-party back-end service is employed. All persistent data is stored in MongoDB and survives a restart of the server.

## 2. Project Team

The team members whose details are recorded in the project files are listed below. The remaining rows must be completed with the full name and student identification number of each member before submission.

| Full name                   | Student ID | Main contribution |
| -------------------------   | ---------  | ------------------------------------------------------------- | 
| Ahmed Osama Hassanien Daoud | 2401245963 | Seed data (`data.js`, `seed.js`), documentation, Orders view |
| Mohamed Elkhamaty           | 2401245907 | Product listing page |
| Mohamed Wafik Mohamed       | 23011500   | Server core and integration setup |
| Gala Fares Fayez            | 2401244110 | Product model and read routes |
| Basmala Kamal Fayad         | 2401248262 | Product write routes |
| Habiba Ayman Gad            | 2401243040 | Orders back-end |
| Salma Ibrahim Elsayed       | 2401242111 | Error handling, API test collection and test coordination |
| Ahmed Ashraf Ahmed          | 2401248346 | Landing page and order form |
| Basmala Emad Eldin          | 2401249438 | Product details page |
| Basmala Maher Mustafa       | 2401241674 | Product management page |

## 3. Technology Stack

| Layer                   | Technologies                                                                                       |
| ----------------------- | -------------------------------------------------------------------------------------------------- |
| Front-end               | HTML5, CSS3 (custom properties, light and dark themes), JavaScript (ES6+), Fetch API, Google Fonts |
| Back-end                | Node.js, Express 4, Mongoose 8                                                                     |
| Database                | MongoDB                                                                                            |
| Supporting libraries    | `cors`, `dotenv`, `bcryptjs`, `nodemon`                                                            |
| Verification            | Postman collection, executable with Newman                                                         |

## 4. System Architecture

### 4.1 Overview

The application follows a client-server architecture. The Express server exposes the REST API under the `/api` prefix and also serves the static `frontend/` directory, so that the interface and the API share one origin (`http://localhost:5000`). Mongoose maps application objects to MongoDB documents and enforces schema-level validation. A central error-handling middleware converts all failures into a uniform JSON response of the form `{ "message": "..." }`.

### 4.2 Repository Structure

```
backend/
  server.js              Application entry point: middleware, routing, database connection
  data.js                Seed data for the products collection
  seed.js                Seed script for the products collection
  seedWebsiteReviews.js  Seed script for website reviews
  models/                Mongoose schemas (Product, Order, Review, WebsiteReview, User, Contact)
  routes/                Route modules (products, orders, reviews, website reviews, auth, contact)
  middleware/            Central error handling (errorHandler.js)
  tests/                 Postman collection and test checklist
frontend/
  index.html             Landing page
  pages/                 Listing, details, order, orders, cart, checkout, authentication and about pages
  css/  js/  assets/     Stylesheets, scripts and static resources
  specs/                 Design measurements for each section
```

## 5. Database Design

| Model         | Purpose                                              | Principal fields (required fields marked \*)                                                                                       |
| ------------- | ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Product       | Main collection displayed by the application         | `name`\*, `description`\*, `price`\* (minimum 0), `category`\*, `stock`, `image`, `rating` (0 to 5), `featured`, `createdAt`       |
| Order         | Created by visitors who place an order               | `customerName`\*, `email`\*, `phone`\*, `address`\*, `items`\* (productId, name, price, quantity), `total`\*, `discountCode`, `discountAmount`, `status`, `createdAt` |
| Review        | Customer review of a single product                  | `productId`\*, `customerName`\*, `email`, `rating`\* (integer, 1 to 5), `comment`\*                                                |
| WebsiteReview | Testimonial about the store, shown on the home page  | `name`\*, `email`, `rating`\* (1 to 5), `comment`\*, `avatar`, `verified`                                                          |
| User          | Registered account                                   | `fullName`\*, `email`\*, `password`\* (minimum 8 characters, stored as a hash), `avatar`, `acceptedTerms`\*                        |
| Contact       | Message submitted through the contact form           | `name`\*, `email`\*, `subject`\*, `message`\*                                                                                      |

The seed script `seed.js` removes existing products and inserts 24 documents from `data.js`, four in each of six categories (accessories, gaming, headphones, laptops, phones and televisions). The script may be executed repeatedly without producing duplicate documents.

## 6. API Specification

**Base URL:** `http://localhost:5000/api`

**Error convention.** Every error response has the form `{ "message": "..." }`. Status `400` denotes missing or invalid input or a malformed identifier, `404` denotes a resource or route that does not exist, and `500` denotes an unexpected server error. Successful creation returns `201`.

| Method | Endpoint                          | Description                                                                                         | Success |
| ------ | --------------------------------- | --------------------------------------------------------------------------------------------------- | ------- |
| GET    | `/api/health`                     | Reports server status and database connection state                                                 | 200     |
| GET    | `/api/products`                   | Lists products. Optional query parameters: `category`, `search`, `minPrice`, `maxPrice`, `featured`, `sort` (`newest`, `rating`, `price-asc`, `price-desc`), `limit` | 200 |
| GET    | `/api/products/:id`               | Returns one product                                                                                 | 200     |
| POST   | `/api/products`                   | Creates a product                                                                                   | 201     |
| PUT    | `/api/products/:id`               | Updates a product                                                                                   | 200     |
| DELETE | `/api/products/:id`               | Deletes a product and returns `{ "message": "Deleted" }`                                            | 200     |
| GET    | `/api/orders`                     | Lists all orders, newest first                                                                      | 200     |
| POST   | `/api/orders`                     | Creates an order after validating required fields, e-mail format, non-empty items and the total     | 201     |
| POST   | `/api/orders/validate-discount`   | Validates a discount code against a subtotal                                                        | 200     |
| GET    | `/api/products/:productId/reviews`| Lists the reviews of a product with pagination (`page`, `limit`) and a rating summary               | 200     |
| POST   | `/api/products/:productId/reviews`| Creates a product review                                                                            | 201     |
| GET    | `/api/reviews/:id`                | Returns one review                                                                                  | 200     |
| PUT    | `/api/reviews/:id`                | Updates a review                                                                                    | 200     |
| DELETE | `/api/reviews/:id`                | Deletes a review                                                                                    | 200     |
| GET    | `/api/website-reviews`            | Lists website testimonials (optional `limit`, maximum 100)                                          | 200     |
| POST   | `/api/website-reviews`            | Creates a website testimonial                                                                       | 201     |
| POST   | `/api/auth/register`              | Registers a user account                                                                            | 201     |
| POST   | `/api/auth/login`                 | Authenticates a user (`401` for invalid credentials)                                                | 200     |
| POST   | `/api/contact`                    | Stores a contact message                                                                            | 201     |

Further details on the review endpoints are provided in `backend/REVIEWS_API.md`.

## 7. Installation and Execution

### 7.1 Prerequisites

- Node.js (long-term support release) and npm
- MongoDB Community Edition running locally, or a MongoDB Atlas connection string

### 7.2 Environment Configuration

Create a file named `.env` in the `backend/` directory. This file contains deployment-specific values, is excluded from version control, and must never be committed.

| Variable    | Description                | Example                                       |
| ----------- | -------------------------- | --------------------------------------------- |
| `PORT`      | Port on which the server listens | `5000`                                  |
| `MONGO_URI` | MongoDB connection string  | `mongodb://127.0.0.1:27017/electronics-store` |

### 7.3 Procedure

Execute the following commands from the repository root:

```bash
cd backend
npm install
npm run seed
npm run dev
```

1. `npm install` installs the dependencies declared in `package.json`. This command must be repeated after each update of the repository, because new dependencies may have been added.
2. `npm run seed` populates the products collection.
3. `npm run dev` starts the server with automatic restart. The message `MongoDB connected` confirms a successful database connection.

The application is then available at `http://localhost:5000`, and the products listing at `http://localhost:5000/pages/products.html`.

## 8. Testing and Validation

The API is verified by a Postman collection located at `backend/tests/api/api.postman_collection.json`. The collection contains 59 requests organised in five ordered groups (Products, Orders, Reviews, Error cases and Cleanup). It is self-contained: it creates its own test product, verifies each filter against it, and removes it afterwards. Each request carries assertions on the status code and on the response body, and every error response is checked for the `{ "message": "..." }` structure.

To execute the collection from the command line, run the following from `backend/`:

```bash
npx newman run tests/api/api.postman_collection.json
```

The expected status code for every request and the recorded results are documented in `backend/tests/CHECKLIST.md`. In the recorded integration run, which used a real server and a seeded MongoDB instance, all 59 requests and 143 assertions passed. The same run confirmed that products, orders and reviews persist across a server restart and that the seed script is idempotent.
