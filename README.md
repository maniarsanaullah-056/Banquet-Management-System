# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Run with the Express and MongoDB backend

1. In the separate backend folder, set the MongoDB URI in `.env` and run `npm run dev`. Its default port is **5000**.
2. In this React project, run `npm ci` then `npm run dev`. Vite forwards browser requests under `/api` to the backend. Use the exact React origin printed by Vite for the backend's `FRONTEND_ORIGIN`.
3. Sign in at `/admin/login` with the server account provisioned by `npm run admin:create` in the backend folder. Add an active hall in **Hall Management** if the MongoDB database is empty.
4. Open `/booking` in a separate browser session and submit a request. Open **All Bookings** or **Pending Bookings** in the admin session to see it. Use **Refresh** to load the list immediately.

If Express uses a different address, set `BANQUET_API_TARGET` in this frontend's `.env.local` to the backend origin and restart Vite. For example:

```dotenv
BANQUET_API_TARGET=http://127.0.0.1:5001
```

For a production build, run `npm run build` and `npm start` in this folder, or use a web server that forwards `/api` to Express. Set the backend's allowed origin to the website's origin and enable secure cookies when serving through HTTPS.

Booking data and admin sessions now come from Express. Contact messages and feedback also go to Express, and **Customer Inbox** uses the backend admin session. To retain earlier browser records, download **Export Old Browser Data** in Settings and use the backend's legacy import command. The previous SQLite inbox file can also be passed to that importer.
