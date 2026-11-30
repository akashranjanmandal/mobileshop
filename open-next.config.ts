import { defineCloudflareConfig } from "@opennextjs/cloudflare";

export default {
  ...defineCloudflareConfig(),
  // `npm run build` is the OpenNext build itself, so the inner Next.js build must not call it again
  buildCommand: "npm run build:next",
};
