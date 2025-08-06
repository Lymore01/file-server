import express, { Router } from "express";
import {
  getHealth,
  getAFile,
  getAllFiles,
  getCacheStats,
} from "../../controllers/files/index.js";

export const filesRouter: Router = express.Router();

filesRouter.get("/health", (req, res) => getHealth(req, res));
filesRouter.get("/cache-stats", (req, res) => getCacheStats(req, res));
filesRouter.get("/files/:fileName", (req, res) => getAFile(req, res));
filesRouter.get("/files", (req, res) => getAllFiles(req, res));

