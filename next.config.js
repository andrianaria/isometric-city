const { withGTConfig } = require("gt-next/config");
const { existsSync } = require("node:fs");
const path = require("node:path");

const spritePath = path.join(__dirname, "public", "assets", "sprites_red_water_new");
const mediaPresent = existsSync(`${spritePath}.png`) || existsSync(`${spritePath}.webp`);
const mediaEnabled = process.env.NEXT_PUBLIC_MEDIA_ENABLED === undefined
  ? mediaPresent
  : process.env.NEXT_PUBLIC_MEDIA_ENABLED === "true";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  reactCompiler: true,
  env: {
    NEXT_PUBLIC_MEDIA_ENABLED: String(mediaEnabled),
  },
};

module.exports = withGTConfig(nextConfig, {
  runtimeUrl: null,
  cacheUrl: null,
  loadTranslationsPath: './src/loadTranslations.ts',
});
