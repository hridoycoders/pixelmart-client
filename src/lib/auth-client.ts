// Better Auth client for the PixelMart frontend.
// Talks to the Express backend's /api/auth handler with the browser session
// cookie (credentials included for cross-origin localhost:3000 -> :5000).

import { createAuthClient } from "better-auth/react";
import { apiBaseUrl } from "@/lib/site";

export const authClient = createAuthClient({
  baseURL: apiBaseUrl,
  fetchOptions: {
    credentials: "include",
  },
});
