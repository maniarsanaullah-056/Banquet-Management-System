import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { createCustomerInbox } from './server/customerInbox.js';

export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), 'BANQUET_'), ...process.env };
  const inbox = createCustomerInbox(env);
  return {
    plugins: [
      react(),
      {
        name: 'banquet-customer-inbox',
        configureServer(server) {
          server.middlewares.use(inbox);
        },
        configurePreviewServer(server) {
          server.middlewares.use(inbox);
        },
      },
    ],
  };
});
