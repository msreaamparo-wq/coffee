# Rea's Coffee & Kitchen

Coffee, pastries and all-day meals in Cebu City, with online ordering and a staff dashboard.

**Live site:** <https://msreaamparo-wq.github.io/coffee/>
**Team login:** <https://msreaamparo-wq.github.io/coffee/?team>

## What customers can do

- Browse the menu by category: coffee, not coffee, bakery, all-day meals and desserts
- Add items and check out for pickup, dine-in or delivery. No account needed.
- Get an order code right away and track the order with the code and their mobile number
- Turn a light 3D cup in the hero by dragging it

## What the team can do

| | Staff | Owner |
| --- | :-: | :-: |
| See new orders, updated every 10 seconds, with a chime | ✓ | ✓ |
| Move orders: New → Making → Ready → Done, or cancel | ✓ | ✓ |
| Mark menu items sold out | ✓ | ✓ |
| Sales overview: today, last 7 days, best sellers | | ✓ |
| Change prices, add or delete menu items, set best sellers | | ✓ |
| Add staff, reset their passwords, turn their access off | | ✓ |

### First time: create the owner account

Open `?team`. If no owner exists yet, the page shows **Create the owner account**. Choose your own email and password there. That screen disappears once the owner exists. Then add staff from **Team** in the dashboard.

## Backend (Supabase)

- Project: `okkftsurstnouvjvygre`, tables `coffee_staff`, `coffee_menu_items` and `coffee_orders`
- `supabase/schema.sql` holds the tables, row-level security and functions
- `supabase/functions/coffee-team` creates the owner and staff accounts
- Prices are calculated in the database, so a customer cannot change the total from the browser
- The browser only uses the publishable key. Never put a service-role key in this repository.

For password-reset emails, set **Authentication → URL Configuration → Site URL** in Supabase to the live site URL and add `https://msreaamparo-wq.github.io/coffee/**` to the redirect URLs.

## Edit shop details

Address, phone, hours and social links are in `src/data/shop.ts`. Menu items, prices and photos are edited from the owner dashboard.

## Develop

Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Every push to `main` builds and publishes to GitHub Pages through `.github/workflows/deploy.yml`.

## Project structure

```text
src/
  components/   Header, menu rows, cart, order tracking, the 3D cup
  context/      Login session and cart
  data/         Shop details (address, hours, phone)
  lib/          Supabase client, menu and team API calls, formatting
  sections/     Public website sections
  team/         Team login and dashboard (orders, menu, overview, team)
supabase/       Database schema and the team accounts function
```

## Photos

Our own photos are in `src/assets/images`. Food photos without a local file come from Unsplash under the [Unsplash License](https://unsplash.com/license).
