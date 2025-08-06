import path from "path";
import { watchFile } from "fs";

export interface ICache {
  cacheData: Record<string, string>;
  watchedFiles: Set<string>;
  cacheMeta: Record<string, number>;
  expiryDuration: number;
  FILES_DIR: string;

  startExpiryChecker: () => void;
  watchAndCache: (file: string) => void;
  read: (fileName: string) => string | null;
  write: (fileName: string, data: string) => void;
}

export class Cache implements ICache {
  cacheData: Record<string, string> = {};
  watchedFiles: Set<string> = new Set();
  cacheMeta: Record<string, number> = {};
  expiryDuration: number;
  FILES_DIR: string;

  constructor(protected filesDir: string, expiry = 60_000) {
    this.FILES_DIR = filesDir;
    this.expiryDuration = expiry;
    this.startExpiryChecker();
    console.log("Cache started...");
  }

  startExpiryChecker(): void {
    setInterval(() => {
      const now = Date.now();

      for (const file in this.cacheMeta) {
        const cachedAt = this.cacheMeta[file];

        if (now - cachedAt > this.expiryDuration) {
          console.log(`[EXPIRE] Cache expired for: ${file}`);
          delete this.cacheData[file];
          delete this.cacheMeta[file];
          this.watchedFiles.delete(file);
        }
      }
    }, 10_000);
  }

  watchAndCache(file: string): void {
    if (this.watchedFiles.has(file)) return;

    const filePath = path.join(this.FILES_DIR, file);

    watchFile(filePath, (curr, prev) => {
      if (curr.mtimeMs !== prev.mtimeMs) {
        console.log(`[WATCH] File changed: ${file}`);
        delete this.cacheData[file];
        delete this.cacheMeta[file];
      }
    });

    this.watchedFiles.add(file);
  }

  read(fileName: string): string | null {
    const data = this.cacheData[fileName];
    if (typeof data === "undefined") {
      console.log("File Not in Cache");
      return null;
    }

    return data;
  }

  write(fileName: string, data: string): void {
    console.log(`Writing to ${fileName}`);
    this.cacheData[fileName] = data;
    this.cacheMeta[fileName] = Date.now();
    this.watchAndCache(fileName);
  }
}
