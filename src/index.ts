import dotenv from "dotenv";
dotenv.config();
import express from "express";
import { logger } from "./middlewares/logger.js";
import { config } from "./config/index.js";
import { initCache } from "./cache/initCache.js";
import { filesRouter } from "./routes/files/index.js";
initCache();

const app = express();

const PORT = config.PORT;

// middlewares
app.use((req, res, next) => logger(req, res, next));
app.use("/", filesRouter);

// start server
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}...`);
});
