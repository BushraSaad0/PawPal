# PawPal – Pet Care App

A pet-care web application prototype with adaptive UX and friction detection.
Course project for **User Interface Design (HCI 2011)**, Umm Al-Qura University – **Team 16**.

| | |
|---|---|
| **Live demo** | https://peppy-genie-fb7256.netlify.app/⁠ |
| **Demo video (2–3 min)** | https://drive.google.com/file/d/1QUfDbgD6E39CA-M0w03yzrC3QsWRb58b/view?usp=drivesdk |
| **Figma design** | https://www.figma.com/proto/u0QPUMj2hy9oZ2bCtwP9ay/PawPal--Copy-?node-id=39-1105&p=f&t=drOYzCndv2n7SBeJ-1&scaling=min- |

## What is PawPal?

PawPal lets pet owners create an account (or continue as a guest), save pet profiles, shop for pet products, order gifts and request a veterinary consultation. The interface senses when a user is struggling and adapts to help, and interaction events are saved to a database so they can be monitored.

Shopping, payment, Face ID and the veterinary chat are **demonstrations only**: there is no payment gateway and no real veterinarian service.

## Main features

- Create account, log in, forgot password, guest mode, Face ID dialog (demo)
- Pet profiles: add pets, switch between pets, pet information pages
- Shop: search, category filters, sorting, and "Recommended for [pet]" picks
- Cart, checkout with order summary, demo payment
- Gifts and veterinary consultation request with chat (demo)
- High Contrast mode that the user can switch on or off

## Adaptive UX and friction detection

- **Hesitation sensing:** if a field stays focused for 8 seconds with no input, its help text is shown and a hesitation event is logged.
- **Dynamic error adaptation:** all forms use field-level messages with a warning icon. After 3 errors the interface switches to a simplified, high-contrast layout with larger controls and all hints visible.
- **User control:** the user can leave the adaptive mode with the "Back to normal view" button or the Escape key.
- **Friction log:** every event is shown in the footer panel and saved to the database.

## Phase 4 refinements (from the AI-assisted evaluation)

1. **Higher contrast:** primary colour changed from `#d97706` to `#b45309` (white text on buttons: 3.19:1 → 5.02:1).
2. **Specific error messages:** each empty field has its own message and a warning icon.
3. **Checkout order summary:** items, quantities, total, an "Edit cart" link and "Step 1 of 2".

## Technologies

- HTML5, CSS3, vanilla JavaScript (no framework)
- Supabase (PostgreSQL) for interaction logs and pets, through `supabase-js` 2.45.4 loaded from a CDN
- Netlify for hosting; Figma for the design

## Project structure

```
index.html            Page shell and navigation
styles.css            Styles, normal and high-contrast themes
app.js                Application logic, views, validation, adaptive behaviour
db.js                 Supabase integration (logs and pets)
images/               Illustrations and product images
supabase-setup.sql    Database tables and policies
README-DB.md          Database setup details
```

## Run locally

1. Download or clone this repository.
2. Open the folder in VS Code and start it with the **Live Server** extension (right-click `index.html` → *Open with Live Server*), or open `index.html` in a browser.
3. The app works without the database. To enable it, follow the steps below.

## Database setup (optional)

1. Create a project at [supabase.com](https://supabase.com).
2. In the SQL Editor, run `supabase-setup.sql` once. **Warning:** the script starts with `drop table`, so it deletes existing data in the two tables.
3. Copy your Project URL and public (anon) key into the top of `db.js`.
4. Open the app, trigger an error (for example, press *Create Account* with empty fields) and check the `interaction_logs` table in the Table Editor.

Passwords and e-mail addresses are never saved. More details are in `README-DB.md`.

## Limitations

- Course prototype: use fake data only.
- The database is open for the prototype (no user accounts or per-user policies). Supabase Auth with row-level security is future work.
- The adaptive thresholds (8 seconds, 3 errors) were chosen for demonstration and were not tuned with real users.

## Use of AI tools

Claude (Anthropic) and ChatGPT (OpenAI) were used for code review and fixes, AI-assisted usability evaluation (heuristic audit and persona walkthroughs), and drafting parts of the report, with the instructor's permission. All project decisions and final content were reviewed by the team. See Appendix C of the final report for the full disclosure.

## Team

- Bushra Saad – 446002602
- Asayel Bijad – 446002680
