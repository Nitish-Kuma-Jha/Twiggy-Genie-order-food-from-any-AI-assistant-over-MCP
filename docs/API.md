# API
All `/api` routes need `Authorization: Bearer <token>` except the first three. Errors: `{error, code?}` (400, or 401).

| Method | Path | Purpose |
|--|--|--|
| POST | /api/register, /api/login | Get a token |
| POST | /api/eval/token | Temporary evaluation user |
| GET, PUT | /api/me | Profile and balance |
| GET | /api/restaurants, /api/restaurants/:id/menu | Browse |
| GET | /api/moods?mood= | Mood history and picks |
| GET, POST, DELETE | /api/cart | Cart |
| POST | /api/orders/preview | Validate and get confirmation_id |
| GET, POST | /api/orders | List, place |
| POST | /api/orders/:id/cancel | Cancel |
| GET | /api/events?token= | Live order status (SSE) |
| GET, POST | /api/chats | List, create |
| GET, PATCH, DELETE | /api/chats/:id | Read, rename, delete |
| POST | /api/chats/:id/messages | Talk to Genie |

`INSUFFICIENT_BALANCE` is the error code when an order exceeds the available balance.

## MCP
Streamable HTTP at `/mcp` with the same Bearer token. Tools: search_restaurants, get_menu, add_to_cart, view_cart, preview_order, place_order, track_order, cancel_order.
```
curl -X POST http://localhost:3000/api/eval/token -H "Content-Type: application/json" -d '{"diet":"veg","allergens":["peanut"],"city":"Bengaluru","budget":500}'
npx @modelcontextprotocol/inspector
```

## Group orders and suggestions
| Method | Path | Purpose |
|--|--|--|
| GET, POST | /api/group/:code, /api/group/:code/items | Guest view and add (no login) |
| GET, POST | /api/groups | Current group, start one |
| POST | /api/groups/:code/preview, /order | Host checkout |
| DELETE | /api/groups/:code | Close |
| GET | /api/suggestions | Time and weather picks |
