# Campus Lost and Found Portal

**P. Venkata Harish | PRN: 250200286 | Section 4**
Web Technology and Internet Programming - Individual Project, Sai University

A full-stack web app where users report lost or found items, search listings,
submit claims, and track recovery requests.

## Live URL
(add after deployment)

## Tech Stack
HTML5, CSS3, JavaScript ES6+ (modules, Fetch API) | Node.js, Express.js | MongoDB (Mongoose) | JWT + bcrypt | Postman | Git/GitHub

## Features
- User registration, login, logout, protected routes
- Report lost/found items with optional image
- Search by keyword; filter by category, location, type
- Claim submission, approval and rejection
- User dashboard and admin dashboard with statistics
- Custom feature: date sorting (newest/oldest)

## Setup
1. `npm install`
2. Copy `.env.example` to `.env` and set `MONGO_URI` and `JWT_SECRET`
3. `npm run seed` (loads 12 sample items and test users)
4. `npm run dev`, then open http://localhost:5000

## Test accounts (after seeding)
- Admin: admin@sai.edu / password123
- User: ravi@sai.edu / password123

## API Overview
| Method | Route | Access |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | Public |
| GET | /api/items (search/filter/sort) | Public |
| POST/PUT/DELETE | /api/items | Logged in (owner/admin) |
| POST | /api/claims | Logged in |
| GET | /api/claims/mine, /api/claims/received | Logged in |
| PUT | /api/claims/:id | Item owner/admin |
| GET | /api/admin/stats, /api/admin/claims | Admin only |

## Deployment
Deployed on Render with MongoDB Atlas. Live URL:https://campus-lost-and-found-lgil.onrender.com
Note: free hosting has temporary disk storage, so uploaded images may disappear after a restart. Seed items have no images.