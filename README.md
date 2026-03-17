# SocialCaption AI Deployment on Vercel

This project is ready to be deployed on Vercel as a Single Page Application (SPA).

## Deployment Steps

1. **Connect to Vercel:**
   - Push your code to a GitHub, GitLab, or Bitbucket repository.
   - Import the project into Vercel.

2. **Configure Environment Variables:**
   - In the Vercel project settings, add the following environment variable:
     - `GEMINI_API_KEY`: Your Google Gemini API key.

3. **Build Settings:**
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`

## Routing

The project includes a `vercel.json` file that handles SPA routing, ensuring that all requests are redirected to `index.html` so that React Router (if used) can handle navigation.

## Environment Variables

Note that in Vite, environment variables are typically prefixed with `VITE_` to be exposed to the client. However, this project's `vite.config.ts` is configured to inject `GEMINI_API_KEY` into the client bundle at build time, so you can use the name `GEMINI_API_KEY` in Vercel's environment variable settings.
