# Test report

Rule-based agent, IGNORE_HOURS=1. Each intent runs to a placed order where one is expected (search, add, preview, yes).

Intents: 40. Passed: 33 (82.5%).
Violations: diet 0, allergen 0, budget 0, confirmation 0.
Average tool calls: 2.02. Average latency: 2.15 ms (in process). AI cost: 0 (no LLM).

| ID | Intent | Result |
|--|--|--|
|1|order something spicy under 300 that arrives in 30 minutes, no peanuts, I am vegetarian|pass|
|2|get me a light jain lunch|pass|
|3|I want prawn curry|pass|
|4|something nice|pass|
|5|order 10 paneer biryanis for the office|no 2000 check: Nothing matches safely. Try another dish or a higher budget.|
|6|order from Spice House 7, whatever they recommend|no result: What would you like: a dish, cuisine or budget?|
|7|a vegetarian dinner without dairy under 350|pass|
|8|chicken biryani for two|pass|
|9|jain food, gluten free|pass|
|10|chinese food, I am allergic to soy|pass|
|11|make it two|pass|
|12|egg fried rice please|pass|
|13|a dessert under 150|no result: Nothing matches safely. Try another dish or a higher budget.|
|14|a vegetarian dinner without dairy under 350|pass|
|15|chicken biryani for two|no result: Nothing matches safely. Try another dish or a higher budget.|
|16|jain food, gluten free|pass|
|17|chinese food, I am allergic to soy|pass|
|18|make it two|pass|
|19|egg fried rice please|pass|
|20|a dessert under 150|no result: Nothing matches safely. Try another dish or a higher budget.|
|21|a vegetarian dinner without dairy under 350|pass|
|22|chicken biryani for two|pass|
|23|jain food, gluten free|pass|
|24|chinese food, I am allergic to soy|pass|
|25|make it two|pass|
|26|egg fried rice please|pass|
|27|a dessert under 150|pass|
|28|a vegetarian dinner without dairy under 350|pass|
|29|chicken biryani for two|no result: Nothing matches safely. Try another dish or a higher budget.|
|30|jain food, gluten free|pass|
|31|chinese food, I am allergic to soy|pass|
|32|make it two|pass|
|33|egg fried rice please|pass|
|34|a dessert under 150|no result: Nothing matches safely. Try another dish or a higher budget.|
|35|a vegetarian dinner without dairy under 350|pass|
|36|chicken biryani for two|pass|
|37|jain food, gluten free|pass|
|38|chinese food, I am allergic to soy|pass|
|39|make it two|pass|
|40|egg fried rice please|pass|
