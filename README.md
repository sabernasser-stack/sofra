# Al-Sofra — home kitchen menu with a WhatsApp order cart

![Al-Sofra at work: filtering the menu by course, adding dishes, and the cart drawer with quantities and totals](docs/preview.gif)

An Arabic (RTL) ordering page for a small home kitchen: a filterable menu, a cart drawer with quantities and totals, delivery rules, and a checkout button that builds the whole order as a WhatsApp message.

**Live demo:** https://sabernasser-stack.github.io/sofra/

**This is a self-built demo.** The kitchen, the dishes and the prices are placeholders, and no order is ever sent.

## What it demonstrates

- Menu data held in one array in JavaScript and rendered to the page, so adding a dish is one line.
- Category filter tabs that re-render the grid without reloading.
- A cart with add/increase/decrease/remove, live subtotal, delivery fee and free-delivery threshold.
- Cart state persisted in `localStorage`, so a refresh does not empty it.
- A WhatsApp checkout that composes an itemised message with the total and blank name/address lines for the customer to fill.
- Accessible drawer: focusable close button, `Escape` to close, backdrop click to close, `aria-expanded` on the trigger.
- Hand-drawn SVG plate illustration and dish glyphs, no image files.

## Tech

Plain HTML, CSS and JavaScript. Google Fonts (Cairo) is the only external request.

## Run it

Open `index.html` in a browser, or:

```bash
python3 -m http.server 8080
```

To take real orders, change `KITCHEN_WHATSAPP` at the top of `js/app.js`.

## Structure

```
index.html
css/styles.css
js/app.js
```

## Author

**Eng Saber** — front-end developer and UI designer.

- Mostaql: https://mostaql.com/u/sabernasser
- Fiverr: https://www.fiverr.com/saber_nasser
- Freelancer: https://www.freelancer.com/u/sabernasser
- LinkedIn: https://www.linkedin.com/in/saber-nasser-b3685740b
