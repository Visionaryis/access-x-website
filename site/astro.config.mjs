import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://access-x.com",
  trailingSlash: "never",
  build: { format: "file" },
  devToolbar: { enabled: false },
});
