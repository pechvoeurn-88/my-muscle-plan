# YouTube exercise videos setup

1. Open Google Cloud Console: https://console.cloud.google.com/
2. Create/select a project and enable **YouTube Data API v3**.
3. Create an API key under APIs & Services → Credentials. Restrict the key to YouTube Data API v3 and, for a deployed site, restrict HTTP referrers to your website domain.
4. In the project root, create a file named `.env` (same folder as `package.json`).
5. Add this line, replacing the placeholder with your key:

   `VITE_YOUTUBE_API_KEY=YOUR_REAL_API_KEY`

6. Restart Vite (`npm run dev`). Vite environment variables are loaded when the dev server starts.

When a user opens an exercise detail popup, the app searches for an embeddable YouTube video and plays it inside the popup. Results are cached in memory for the current page session. Closing the popup removes the iframe and stops playback.

**Security note:** A `VITE_` variable is included in browser code and is visible to visitors. Restrict the API key by API and HTTP referrer. For stronger protection, move the YouTube API request to a server-side endpoint.
