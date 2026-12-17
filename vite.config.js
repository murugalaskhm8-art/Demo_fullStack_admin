import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Runs on port 5175 so it can run together with the seller and user apps (5173 and 5174).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5175,
    // Same Express backend as the seller and user apps (used later when you connect the admin API).
    proxy: {
      "/api": "http://localhost:5000",
      "/uploads": "http://localhost:5000",
    },
  },
});
