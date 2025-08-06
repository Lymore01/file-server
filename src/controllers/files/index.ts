import type { Request, Response } from "express";
import { getCache } from "../../cache/initCache.js";
import fs from "fs/promises";
import path from "path";
import { fileExists, getFilesDir, serveFile } from "../../helpers/file.js";
import mime from "mime-types";

const FILES_DIR = getFilesDir();

export const getHealth = async (req: Request, res: Response) => {
  res.json({
    status: "ok",
    timeStamp: new Date(),
  });
};

const cache = getCache();

export const getCacheStats = async (req: Request, res: Response) => {
  res.json({
    filesCached: Object.keys(cache.cacheData).length,
    watchedFiles: [...cache.watchedFiles],
  });
};

export const getAllFiles = async (req: Request, res: Response) => {
  try {
    const files = await fs.readdir(FILES_DIR);
    const metaData = [];

    for (const file of files) {
      const filePath = path.join(FILES_DIR, file);
      const stats = await fs.stat(filePath);

      metaData.push({
        name: file,
        size: stats.size,
        lastModified: stats.mtime,
      });
    }

    res.json({
      files: metaData,
    });
  } catch (err) {
    console.error("Error reading file list:", err);
    res.status(500).json({ error: true, message: "Failed to read file list" });
  }
};

export const getAFile = async (req: Request, res: Response) => {
  const fileName = req.params.fileName;

  if (!fileName) {
    return res
      .status(400)
      .json({ error: true, message: "Please provide a file." });
  }

  if (fileName.includes("..") || path.isAbsolute(fileName)) {
    return res.status(400).json({ error: true, message: "Invalid file path." });
  }

  const mimeType = mime.lookup(fileName) || "application/octet-stream";

  console.log("Mime Type: ", mimeType);

  const filePath = path.join(FILES_DIR, fileName);

  const exists = await fileExists(filePath);

  if (exists) {
    const cacheData = cache.read(fileName);

    if (!cacheData) {
      console.log("[LOG] cache missed!");

      serveFile(filePath)
        .then((data) => {
          res.setHeader("Content-Type", mimeType);
          res.send(data);
          cache.write(fileName, data as string);
        })
        .catch((err) => console.error(`[ERROR]: error serving file, ${err}`));
    } else {
      console.log("[LOG] cache hit!");
      console.log("Serving file from cache");
      res.setHeader("Content-Type", mimeType);
      res.send(cacheData);
    }
  } else {
    res.json({
      error: true,
      message: "File Not Found!",
    });
  }
};
