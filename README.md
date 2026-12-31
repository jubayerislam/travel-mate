# TravelMate

Travel agency website, booking system and admin panel for agencies in Bangladesh.

- `client/`: Next.js website and admin panel (JavaScript, Tailwind, shadcn-style components)
- `server/`: Express REST API with MongoDB

## Run it locally

Needs Node.js 20.9 or newer. MongoDB does not have to be installed: `npm run dev` starts a local one and keeps its data in `server/.data`.

1. Install packages: `npm run setup`
2. Copy `server/.env.example` to `server/.env` and fill in `JWT_SECRET` and `SEED_OWNER_PASSWORD`. Copy `client/.env.example` to `client/.env.local`.
3. Start everything: `npm run dev`. The first start downloads MongoDB (about 600 MB).
4. The first time, in a second terminal, load demo data: `npm run seed`

Website: http://localhost:3000. Customer sign-in: http://localhost:3000/login. Staff sign-in: http://localhost:3000/admin/login, using `SEED_OWNER_EMAIL` and `SEED_OWNER_PASSWORD` from `server/.env`.

`npm run seed -- --reset` deletes everything in the database and loads the demo data again.

Run the API tests with `npm test`. They use a temporary database.

## How it works

- One installation serves one agency.
- Customers can book without an account and open a booking with its code and mobile number. With an account (`/register`, `/login`) they see all their trips at `/account`.
- Mobile numbers are not checked by SMS. An account therefore shows only bookings made while signed in, or added with their code. A manager can reset a customer's password from the customer's page.
- Staff and customers have separate accounts, sign-in pages and session cookies.
- A booking request holds its seats straight away. Cancelling releases them.
- A bKash, Nagad or bank payment sent by a customer counts only after staff verify it.
- Passport and NID files are stored in `server/storage`, never in a public folder. Only the owner, managers and booking staff can open them.

| Role | Access |
|---|---|
| Owner | Everything, including staff and the business profile |
| Manager | Everything except staff and the business profile |
| Accountant | Payments, expenses, reports; can view bookings |
| Booking staff | Bookings and customers; cannot record payments |

## Optional services (`server/.env`)

| Service | Without it |
|---|---|
| Cloudinary | Images are saved in `server/uploads` |
| SMTP | Emails are not sent, only noted in the server log |
| SSLCommerz | The online payment option is hidden |

WhatsApp buttons open a chat with a ready message. Nothing is sent automatically.

## Deploy

1. Create a MongoDB database (Atlas or your own) with backups on.
2. Run the API with `NODE_ENV=production`, `MONGODB_URI`, a new `JWT_SECRET`, `CLIENT_URL` and `PUBLIC_API_URL` (`https://your-site/api`): `npm start --prefix server`. Set `TRUST_PROXY` to the number of proxies in front of it.
3. Build and run the website with `API_ORIGIN` and `SITE_URL` set: `npm run build`, then `npm start --prefix client`. `API_ORIGIN` is read during the build.
4. Serve the website over HTTPS. The sign-in cookie needs it in production.
5. Keep `server/uploads` and `server/storage` on a permanent, backed-up disk.
6. Demo data cannot be loaded in production. Create the first owner with `npm run create-owner --prefix server`.
# travel-mate
