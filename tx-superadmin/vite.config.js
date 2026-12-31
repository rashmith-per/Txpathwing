import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// The super admin console is its own site: its own port here, its own sub-domain in production.
export default defineConfig({
  plugins: [react()],
  server: { port: 5174, strictPort: true, proxy: { "/api": { target: "http://127.0.0.1:8000" } } },
});
