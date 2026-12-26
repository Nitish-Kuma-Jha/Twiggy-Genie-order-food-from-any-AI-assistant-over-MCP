# Architecture
```mermaid
flowchart LR
  React[React client] -->|REST, SSE| Routes[Express routes]
  MCP[External assistant] -->|Bearer /mcp| Tools[MCP tools]
  Routes --> Auth[Auth middleware] --> Ctrl[Controllers] --> Svc[Services]
  Tools --> Svc
  Svc --> Models[Mongoose models] --> DB[(MongoDB)]
```
## Layout
```
client/src/   api/ components/ pages/ hooks/ utils/ constants/ styles/ App.jsx main.jsx
server/
  server.js   startup: connect, seed, resume orders, listen
  src/        app.js config/ routes/ controllers/ services/ models/ middleware/ validators/ mcp/ utils/ data/
  tests/ eval/
dataset/      seed data
```
## Data
Models: User, Restaurant, Dish, Cart, Order, Conversation, OrderConfirmation. Users, carts, orders and chats are read from and written to MongoDB on every request. The fixed restaurant and dish catalog is seeded into MongoDB and cached in memory at startup.

## Safety
UI, chat and MCP share the same services. The LLM has no place-order tool. Free-text descriptions are stripped from dish and restaurant results, so injected text never reaches a model.

## Why the confirmation id lives in code
A prompt can be ignored or injected; a database check cannot. `place_order` needs an id that `preview_order` stored: random, bound to the user and the exact cart, profile and price, valid for 5 minutes, and claimed atomically so it works once.

## When the agent asks or acts
It asks when there is no dish, cuisine, budget or mood to search on, when an allergy is named unclearly, or when "make it two" has no single cart item. Otherwise it searches. Placing always needs a preview and a "yes".

## Orders on serverless
No background timers: status is computed from the order time on each read (`STEP_MS` per stage). The SSE stream polls every 3 s, closes after 25 s and the browser reconnects.

## Limits
Cart claims, confirmations and balance charges are atomic in MongoDB. The per-user lock and rate limiter are per instance, so two instances could still race on a balance check if the cart is refilled in between. Transactions would close that gap.
