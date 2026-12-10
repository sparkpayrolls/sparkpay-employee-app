# SparkPay Employee App

The app staff use to see their pay. It talks only to the SparkPay backend.

## Run locally

**Prerequisites:** Node.js 20 or later.

1. Install dependencies with yarn (this repo uses yarn, not npm; `yarn.lock` is the only lockfile): `yarn install --frozen-lockfile`
2. Copy `.env.example` to `.env.local` and set `VITE_API_URL` to the backend URL, for example `http://localhost:5000`
3. Start the app: `yarn dev`

## Commands

- `yarn dev`: start the dev server on port 3000
- `yarn build`: production build
- `yarn test`: run the tests (Vitest)
