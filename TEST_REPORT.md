# Test report, 26 Dec 2026
Run with an in-memory stand-in for Mongoose (no MongoDB or package downloads were available):
- `server/tests/services.test.js`: 22 passed.
- `npm run eval` logic: 33 of 40 intents passed end to end, 0 diet, allergen, budget or confirmation violations.

**Not yet run:** `npm install`, Vite build, real MongoDB, `server/tests/api.test.js`, the browser, an MCP client, a real LLM key, Vercel deployment.

## Requirement check (from reading the code and the tests above)
| Item | Status |
|--|--|
| M1 auth, profile, per-user data | Done. Budget is now a balance that goes down on delivery |
| M2 commerce API | Done |
| M3 MCP server | Built; not yet tried in a real client |
| M4 agent | Done for rule-based agent; real LLM untested |
| M5 guardrails | Done |
| M6 evals | 40 intents; latency is from the stand-in, so rerun on MongoDB |
| G1 streaming replies and trace | Partial: tool names shown, replies not streamed |
| G2 preference memory | Basic: "my usual" |
| G3 live tracking in chat | Done, not tried in a browser |
| Bonus | Voice and Hinglish present (microphone untested). Group orders and time/weather suggestions added; not tried in a browser or with live weather |
