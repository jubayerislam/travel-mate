# TravelMate client

Next.js website and admin panel. The API is on the `server` branch; the full project is on `master`.

Needs Node.js 20.9 or newer.

1. `npm install`
2. Copy `.env.example` to `.env.local` and set `API_ORIGIN` to the address of the API.
3. `npm run dev`, then open http://localhost:3000

For production, run `npm run build` and `npm start`. `API_ORIGIN` is read during the build.
