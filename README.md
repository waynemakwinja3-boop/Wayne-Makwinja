# MacNet AI

MacNet AI is Wayne Makwinja's project: a responsive learning website and installable PWA that helps people learn about computers and programming with Gemini AI assistance. The Gemini API key stays on the server and is never sent to the browser.

## Run locally

1. Install Node.js, then run `npm install`.
2. Copy `.env.example` to `.env`.
3. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/app/apikey) and add it as `GEMINI_API_KEY` in `.env`.
4. Run `npm run build`, then `npm start`.
5. Open `http://localhost:5174`.

Keep `.env` private. Do not paste the API key into the website, source code, or a public repository. Restart the server after changing `.env`.

To run the Vite development server and API together, run `npm start` in one terminal and `npm run dev` in another, then open the URL printed by Vite.

## Environment variables

- `GEMINI_API_KEY` (required): API key created in Google AI Studio.
- `GEMINI_MODEL` (optional): Gemini model name; defaults to `gemini-2.5-flash`.
- `PORT` (optional): API and production web server port; defaults to `5174`.

The sign-in form in this prototype stores a display name in the current browser only. It is not production authentication.
