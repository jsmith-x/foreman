/// <reference types="vite/client" />

import type { ForemanAPI } from "@shared/types";

declare global {
  interface Window {
    foreman?: ForemanAPI;
  }
}
