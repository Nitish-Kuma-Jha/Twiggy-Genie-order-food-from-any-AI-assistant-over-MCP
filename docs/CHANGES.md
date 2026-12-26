# Changes
## Restructure
- Split into `client` and `server` workspaces with layered folders.
- MongoDB replaces the in-memory maps and the `data.json` fallback. Old `data.json` accounts are not migrated.

## Budget bug
The budget was only compared with each order and never reduced.
- Delivery now deducts the total exactly once (also after a restart).
- Active orders hold their amount, so several orders cannot overspend.
- A popup shows "Insufficient balance" in chat, cart preview and placing.
- A zero balance no longer counts as "no limit", including when saved in Profile.
- A chat limit such as "under 5000" can no longer override the balance.

## Vercel and requirement fixes
- Vercel entry (`api/index.js`, `vercel.json`); simulator and live tracking no longer need a long-running process.
- One confirmation or cart can create only one order.
- Added veg filter, price and ETA filters in MCP, delivery ETA from real prep times.
- "swap the paneer ..." picks the named item; "my usual" reorders; order status appears in chat.
- "non-veg" no longer switches a profile to vegetarian.
- Evaluation now runs each intent to a placed order.
