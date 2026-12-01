# Facecheck

Facecheck is a web application where you take or upload a photo and a hosted
Ultralytics object-detection model looks for a face in it. The model runs
remotely — the app is a thin frontend and a Next.js API route that proxies
the request.

## Running locally

Install dependencies:

    npm install

Copy the example environment file and fill in the three variables:

    cp .env.example .env.local

Start the development server:

    npm run dev

Open http://localhost:3000.

## Environment variables

**ULTRALYTICS_API_KEY** — the secret key sent as a Bearer token with every
prediction request. Never exposed to the browser.

**MODEL_PREDICT_URL** — the full URL of the model's prediction endpoint, for
example `https://predict.ultralytics.com/v1/models/my-model/predict`.

**DETECTION_CONF** — detection confidence threshold, a number between 0 and 1.
Optional; defaults to 0.25 if not set or invalid.

## Deployment

The project deploys to Vercel. Set the three environment variables in the
Vercel project settings. No other configuration is needed.

## Installing as an app

Facecheck works as an installable Progressive Web App: use the **Install app**
button in the header or your browser's install option (on iPhone or iPad, tap
Share then **Add to Home Screen**). The service worker is only registered in a
production build (`npm run build && npm start`), not during development.
