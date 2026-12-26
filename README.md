# Twiggy Genie
AI food ordering on the MERN stack (MongoDB, Express, React, Node) with chat in English, Hindi and Hinglish, and an MCP server.

## Features
- Sign up, log in, demo account, profile with diet, allergens and balance
- Chat and voice ordering, restaurant browsing, live cart, order tracking and cancel
- Allergen, diet, closed-restaurant, balance and above-₹2000 checks
- Group orders: share a link, friends add items with their own diet and allergens, the host pays
- "Suggest for now": picks by time of day and weather (Open-Meteo, no key)
- Calendar, monthly report (CSV, print), mood picks, reorder
- Optional LLM agent (Gemini or any OpenAI-compatible API) with a rule-based fallback

## Requirements
Node 20.19+ and MongoDB (local server or a free Atlas cluster).

## Setup
```
cp .env.example .env        # Windows: copy .env.example .env
npm install                 # installs client and server, builds React
node --env-file=.env server/server.js
```
Open http://localhost:3000. Demo login: `demo@twiggy.test` / `demo123`.
Restaurants and dishes are loaded from `dataset/` on first start.

Development: run `npm run dev:server` and `npm run dev:client` in two terminals, then open http://localhost:5173.

## Environment
| Key | Meaning |
|--|--|
| MONGODB_URI, MONGODB_DB | Database connection (defaults: local MongoDB, `twiggy`) |
| JWT_SECRET | Long random string. If empty, logins reset on restart |
| GEMINI_API_KEY, GEMINI_MODEL | Gemini agent |
| LLM_API_KEY, LLM_BASE_URL, LLM_MODEL | OpenAI-compatible agent (takes priority) |
| PORT, STEP_MS, IGNORE_HOURS | Port, order status interval, ignore opening hours |

## How the balance works
The profile budget is your remaining balance. It is deducted when an order is delivered. Money for orders still on the way is held. An order above the available amount shows "Insufficient balance". Cancelled orders cost nothing. Edit the value in Profile to top up; leave it empty for no limit. A limit typed in chat ("under 300") applies on top of the balance.

## Scripts
`npm test` and `npm run eval` need a running MongoDB. They **drop** the `twiggy_test` and `twiggy_eval` databases, so do not use those names for real data.

## Deploy on Vercel
1. MongoDB Atlas: create a free cluster (Mumbai), a database user, and allow `0.0.0.0/0` under Network Access.
2. Push this folder to GitHub (`vercel.json` must be at the repository root).
3. Vercel > Add New > Project > import the repository. Keep the default settings.
4. Add environment variables: `MONGODB_URI`, `JWT_SECRET` (`openssl rand -hex 32`), `MONGODB_DB=twiggy`, and optionally `GEMINI_API_KEY`.
5. Deploy, open the URL and use the demo account. The first request seeds the database and is slow.

Or from a terminal: `npx vercel`, add the variables, then `npx vercel --prod`.

## Connect an MCP client
Get a token from `POST /api/eval/token` (see [docs/API.md](docs/API.md)). MCP Inspector: Streamable HTTP, `https://<app>.vercel.app/mcp`, header `Authorization: Bearer <token>`. Claude Desktop config:
```json
{"mcpServers":{"twiggy":{"command":"npx","args":["-y","mcp-remote","https://<app>.vercel.app/mcp","--header","Authorization:${AUTH}"],"env":{"AUTH":"Bearer <token>"}}}}
```
Tokens last 12 hours.

## Eval results
<!-- eval:start -->
Rule-based agent, IGNORE_HOURS=1. Each intent runs to a placed order where one is expected (search, add, preview, yes).

Intents: 40. Passed: 33 (82.5%).  
Violations: diet 0, allergen 0, budget 0, confirmation 0.  
Average tool calls: 2.02. Average latency: 2.15 ms (in process) on an in-memory database stand-in; rerun for real figures. AI cost: 0 (no LLM).
<!-- eval:end -->
`npm run eval` rewrites this section. Full table: [server/eval/REPORT.md](server/eval/REPORT.md).

## More
[Architecture](ARCHITECTURE.md) · [API and MCP](docs/API.md) · [Changes and budget fix](docs/CHANGES.md) · [Test report](TEST_REPORT.md)
