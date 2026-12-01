import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// The app reads VITE_API_BASE_URL. 
const apiUrl =
  process.env.VITE_API_BASE_URL ||
  process.env.API_BASE_URL ||
  process.env.REACT_APP_API_BASE_URL;
if (apiUrl) {
  process.env.VITE_API_BASE_URL = apiUrl;
}

// Honour HOST and PORT for `npm start`.
const host = process.env.HOST || "127.0.0.1";
const port = Number(process.env.PORT) || 5173;

export default defineConfig({
  plugins: [react()],
  server: { host, port, strictPort: true },
  preview: { host, port, strictPort: true },
});