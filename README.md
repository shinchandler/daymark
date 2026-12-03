# daymark

A calm, personal daily tracker for gym habits, study sessions, finances, and everyday tasks.

**Live app:** https://shinchandler.github.io/daymark/

## What it does

- Check off daily Gym and Study habits.
- Add and complete tasks.
- Log monthly expenses and set a budget.
- Use a responsive dashboard on desktop or mobile.

## Run locally

Requires Node.js and npm.

```bash
npm ci
npm run dev
```

Create a production build with `npm run build`.

## Data and privacy

The app stores tracker data in the browser's `localStorage`. It has no account system or cloud sync, so data is private to each browser and is **not shared** between you and visitors. The public website shares the app itself, not anyone's entries.

## Deployment

The `main` branch automatically builds and deploys to GitHub Pages using `.github/workflows/deploy.yml`.
