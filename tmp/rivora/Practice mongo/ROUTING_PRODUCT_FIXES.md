# Product Routing / Fetch Bug Fixes

## Main bug

The frontend sends category slugs such as `/shop?category=men`, while the backend was treating the value as a MongoDB ObjectId. This caused a Mongoose CastError and product fetch returned 500/empty results.

## Fixed

- `/auth/products?category=men` now supports category slug, category name, or Mongo ObjectId.
- Search query is safely escaped.
- Invalid product IDs return a clean `400` instead of a Mongo CastError.
- Inactive products cannot be fetched from the public product-detail route.
- Product update/delete validates IDs.
- Product detail page now has loading + error states, so it cannot stay stuck on Loader forever after a fetch error.
- API helper handles backend connection errors and normalizes the base URL.
- Server accepts JSON + URL encoded requests and supports credentialed CORS.
- Category API response includes `count`.

## Endpoints to test

- `GET http://localhost:9090/api/health`
- `GET http://localhost:9090/auth/products`
- `GET http://localhost:9090/auth/products?category=men`
- `GET http://localhost:9090/auth/products?category=footwear`
- `GET http://localhost:9090/auth/products?sort=priceLow`
- `GET http://localhost:9090/category`
- `GET http://localhost:9090/auth/products/<VALID_PRODUCT_ID>`

The existing React routes remain:

- `/shop`
- `/shop?category=men`
- `/shop?category=women`
- `/shop?category=footwear`
- `/shop?category=accessories`
- `/product/:id`
