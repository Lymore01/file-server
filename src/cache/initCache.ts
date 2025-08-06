
import path from "path";
import { fileURLToPath } from "url";
import { Cache } from "./cache.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FILES_DIR = path.join(__dirname, "../../files");

let cache: Cache | null = null;

export function initCache(expiry = 60_000) {
  if (!cache) {
    cache = new Cache(FILES_DIR, expiry);
  }
}

export function getCache(): Cache {
  if (!cache) {
    console.warn("Cache not initialized yet. Initializing now...");
    initCache();
  }

  return cache!;
}
