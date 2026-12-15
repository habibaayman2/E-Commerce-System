# Product Reviews API

All routes are mounted under `/api`. Reviews are stored in MongoDB's `reviews` collection.
`productId` is intentionally stored as a string so it supports the numeric IDs in the current
frontend catalogue and MongoDB ObjectId-style product IDs.

## Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/products/:productId/reviews?page=1&limit=10` | List a product's reviews, newest first, with pagination and rating summary |
| POST | `/api/products/:productId/reviews` | Create a product review |
| GET | `/api/reviews/:id` | Get one review |
| PUT | `/api/reviews/:id` | Partially update a review |
| DELETE | `/api/reviews/:id` | Delete a review |

## Create review body

```json
{
  "customerName": "Mona Ali",
  "email": "mona@example.com",
  "rating": 5,
  "comment": "Excellent product and fast delivery."
}
```

`email` is optional. `customerName` must be 2–80 characters, `rating` must be a whole number
from 1 through 5, and `comment` must be 3–2000 characters. The API returns HTTP 400 for
invalid input, 404 when a review does not exist, and 201 when a review is created.

## Example list response

```json
{
  "productId": "1",
  "reviews": [],
  "pagination": { "page": 1, "limit": 10, "total": 0, "pages": 0 },
  "summary": { "averageRating": 0, "totalReviews": 0 }
}
```

#