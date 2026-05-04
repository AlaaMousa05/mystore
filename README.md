# MyStore (Angular SPA)

MyStore is a single-page e-commerce demo built with the latest Angular (standalone components + router). It includes product browsing, product details, a shopping cart, checkout, and an order confirmation page.

## Features

- Product list (`/`) loaded from a local JSON file via `HttpClient`
- Product details (`/product/:id`) with quantity selection
- Shopping cart (`/cart`) with quantity updates, removal, and live total
- Checkout (`/checkout`) using **Reactive Forms** with validations
- Order confirmation (`/success`) with order summary + continue shopping
- Cart state shared across the app via a dedicated `CartService` (persisted to `localStorage`)

## Project Structure

- `src/app/models/` – `Product`, `CartItem`, `Order`
- `src/app/services/` – `ProductService`, `CartService`, `OrderService`, `ToastService`
- `src/app/components/` – reusable UI building blocks
- `src/app/pages/` – route pages (list/details/cart/checkout/success)

## Product Data

Products are served from `public/data.json` and fetched at runtime from `/data.json`.

## Install

```bash
npm install
```

## Run (Dev Server)

```bash
ng serve
```

Then open `http://localhost:4200`.

## Build (Production)

```bash
npm run build
```

Output: `dist/MyStore/`

