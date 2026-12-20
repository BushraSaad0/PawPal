# PawPal — Pet Care Web Application

PawPal is a front-end pet-care web application prototype developed for HCI 2011 (Team 16).

## Features
- Home, My Pets, Add Pet, Shop, Gifts, and Vet Consult screens
- Pet profile forms and client-side interaction flows
- Adaptive UX support, contextual hints, validation feedback, and high-contrast mode
- Session-level friction event logging in the interface

## Technologies
- HTML5
- CSS3
- Vanilla JavaScript
- Optional Supabase integration (database bonus)

## Run locally
1. Download or clone this repository.
2. Open `index.html` in a browser, or use a local development server such as VS Code Live Server.

## Optional Supabase configuration
The database integration is optional and is disabled by default in this public source package.
To configure your own Supabase project, add your Project URL and publishable/anon key in `db.js`.
Do not use a service-role key in browser code. Configure restrictive Row Level Security policies
before enabling database access, and do not store real personal or sensitive data in this course prototype.

The Supabase setup SQL is intentionally not included in this public package because the original
prototype policies were permissive and the setup script contains table-drop statements.

## Live prototype
https://dulcet-salmiakki-d5d841.netlify.app/

## Team
Team 16 — HCI 2011, Umm Al-Qura University
