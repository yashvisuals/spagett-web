# spagett-web 🐕

Frontend for **Spagett**, a doge-themed AI chatbot. React + Vite, with streaming
replies from the [spagett-api](https://github.com/yashvisuals/spagett-api) backend.

**Live:** https://spagett-web.vercel.app
_(free tier — the first reply may take ~30s while the API wakes up)_

## Run locally
The backend must be running first.

```bash
cp .env.example .env   # set VITE_API_URL to your backend URL
npm install
npm run dev
```

## Environment variables
| Key | Purpose |
|-----|---------|
| `VITE_API_URL` | backend base URL (e.g. `http://localhost:4000` or the deployed API) |
