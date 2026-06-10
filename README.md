# Blarex Admin Portal

Monochrome Next.js admin portal scaffold for the Blarex operations team.

## Tech

- Next.js App Router
- React
- Plain CSS with shared design tokens

## Structure

```text
src
  app
    (auth)
    (portal)
  components
    layout
    portal
    ui
  lib
    api.js
    endpoints.js
    mock-data.js
    navigation.js
    utils.js
```

## Run

```bash
npm install
npm run dev
```

Set `NEXT_PUBLIC_API_BASE_URL` if the backend is not running on `http://localhost:3000`.
