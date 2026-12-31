# TravelMate server

Express REST API with MongoDB. The website is on the `client` branch; the full project is on `master`.

Needs Node.js 20.9 or newer.

1. `npm install`
2. Copy `.env.example` to `.env` and fill in `JWT_SECRET` and `SEED_OWNER_PASSWORD`.
3. `npm run db` starts a local MongoDB. The first start downloads it (about 600 MB).
4. In a second terminal, `npm run dev` starts the API on port 5001.
5. The first time, `npm run seed` loads demo data.

Run the tests with `npm test`. For production, run `npm start`, and create the first owner with `npm run create-owner`.
