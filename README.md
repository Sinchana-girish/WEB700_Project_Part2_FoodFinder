# FoodFinder — Full-Stack Recipe Discovery & Culinary Management Portal

**Course:** WEB700 Web Programming (`WEB700NAA.06948.2267`)  
**Team Members:** Sinchana Girish & Simranjeet Singh Gill  
**Live Application:** https://web-700-project-part2-food-finder.vercel.app  
**GitHub Repository:** https://github.com/Sinchana-girish/WEB700_Project_Part2_FoodFinder  

## Overview
FoodFinder is a cloud-deployed full-stack recipe discovery and culinary management portal built with **Node.js**, **Express.js**, **EJS**, **Sequelize ORM**, and **Neon Cloud PostgreSQL**, hosted on **Vercel**. Public visitors can browse 29 curated recipes, run case-insensitive keyword and category searches (`Op.iLike`), and query RESTful JSON APIs, while authenticated administrators manage recipe records through protected CRUD routes.

## Tech Stack
- **Backend:** Node.js, Express.js
- **Templating & UI:** EJS, CSS3
- **Database & ORM:** Neon Cloud PostgreSQL (SSL), Sequelize ORM (`pg`)
- **Authentication & Security:** `bcrypt`, `express-session`, `connect-pg-simple`, Role-Based Access Control (`admin` / `viewer`), `helmet`
- **Deployment & Planning:** Vercel Serverless, GitHub, Trello

## Key Routes
- `GET /` — Landing portal and API directory
- `GET /recipes` & `GET /recipes/:id` — Visual recipe gallery and individual recipe details
- `GET /search` — Keyword and category recipe search
- `GET /api/recipes`, `GET /api/recipes/:id`, `GET /api/search?keyword=...` — Public JSON API endpoints
- `POST /register`, `POST /login`, `POST /logout`, `GET /dashboard` — User authentication and session-protected dashboard
- `/admin/recipes/*` & `POST/PUT/DELETE /api/recipes` — Administrator-only CRUD routes

## Local Setup
1. Clone the repository and navigate to the project root.
2. Run `npm install` to install dependencies.
3. Configure `.env` with `DATABASE_URL` and `SESSION_SECRET`.
4. Run `node scripts/seed.js` to populate the PostgreSQL database, then start the server with `node server.js`.
