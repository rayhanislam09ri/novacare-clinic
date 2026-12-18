# NovaCare Clinic

Modern clinic website for Savar, Dhaka — doctor directory with search/filter, online appointment booking with instant serial number, health packages, FAQ, contact form, an AI Assistant chatbot (Bangla + English) and an in-site admin panel. Built with plain HTML, CSS and JavaScript; fully responsive for phone and laptop.

## Live Link

https://rayhanislam09ri.github.io/novacare-clinic/

## Features

- Hero with clinic stats, announcement bar and sticky header
- Services with fees and chamber times
- Doctor directory — live search + department filter, book directly from a doctor card
- Health checkup packages with pricing
- Online appointment form with validation and instant serial number
- FAQ accordion and contact form
- AI Assistant chatbot — answers about doctors, fees, booking, lab tests, packages, time/address and emergency from the site's own data, with quick-question buttons
- In-site admin panel (see below) — changes save to `localStorage` and appear on the website immediately

## Admin Panel

The admin panel is **inside the website** (no separate page):

1. Scroll to the footer and click **Admin Panel**, or
2. Log in with the demo password: `admin123`

Dashboard includes appointment list (confirm/delete), doctor add/edit/delete, service add/edit/delete, message inbox, and settings (announcement bar + hotline), plus a demo-data reset.

## Project Structure

```
index.html      — page markup (site + in-site admin view + chatbot)
css/style.css   — design system, layout, responsive styles
js/app.js       — data, rendering, booking, chatbot, admin panel logic
README.md       — this file
```

## Run Locally

Open `index.html` in any browser, or serve the folder:

```bash
npx serve .
```
