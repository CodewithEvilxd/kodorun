import { s3Storage } from "@hot-updater/aws";
import { expo } from "@hot-updater/expo";
import { standaloneRepository } from "@hot-updater/standalone";
import { defineConfig } from "hot-updater";
import { config } from "dotenv";

config({ path: ".env.hotupdater" });

export default defineConfig({
  build: expo(),
  updateStrategy: "appVersion",
  storage: s3Storage({
    bucketName: process.env.BUCKET_NAME!,
    region: "auto",
    endpoint: process.env.R2_ENDPOINT!,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID!,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    },
  }),
  database: standaloneRepository({
    baseUrl:
      process.env.HOT_UPDATER_BASE_URL ||
      process.env.EXPO_PUBLIC_HOT_UPDATER_URL ||
      "https://updates.kodorun.dev/hot-updater",
  }),
});
