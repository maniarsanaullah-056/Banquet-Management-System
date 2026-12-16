# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Customer inbox

Contact messages and feedback submitted through the Contact page are saved in SQLite. Sign in to the existing admin area and open **Customer Inbox** to read submissions from customers on other devices. Messages left by an older version appear only in the browser that originally saved them.

Set a strong inbox password in a git-ignored `.env.local` file or in the server environment:

```dotenv
BANQUET_INBOX_PASSWORD=replace-with-a-strong-password
```

Restart the server after setting it. Use the same password in **Customer Inbox → Open Shared Inbox**. This password is checked by the server and is separate from the app's browser-based admin login.

- Development uses `npm run dev`.
- Production uses `npm run build` and `npm start` on Node.js 22.13 or newer. The server serves both the site and the inbox API. For remote users, serve it over HTTPS through your hosting platform.
- For a persistent deployment, mount a writable volume and set `BANQUET_INBOX_DB` to a file on that volume. The default file is `.banquet-data/customer-inbox.sqlite`. A static-only upload of `dist` does not run the inbox API.
