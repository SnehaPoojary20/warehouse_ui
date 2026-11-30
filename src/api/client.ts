import axios, { AxiosError } from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export function getApiErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    const data = error.response?.data;

    if (typeof data?.detail === "string") {
      return data.detail;
    }

    if (typeof data?.error?.message === "string") {
      return data.error.message;
    }

    if (data && typeof data === "object") {
      const firstField = Object.keys(data)[0];
      const message = data[firstField];

      if (typeof message === "string") {
        return message;
      }
    }
  }

  return "Something went wrong. Please try again.";
}

export default api;