import { PathLike } from "fs";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function fileExists(filePath: PathLike): Promise<boolean> {
  try {
    await fs.access(filePath, fs.constants.F_OK);
    return true;
  } catch (error) {
    return false;
  }
}

type ServeLike = Promise<string | null>;

export async function serveFile(filePath: PathLike): ServeLike {
  try {
    console.log(`Reading file from path: ${filePath}`);
    const data = await fs.readFile(filePath, "utf-8");
    return data;
  } catch (error) {
    console.error("Error reading file:", error);
    return null;
  }
}

export const getFilesDir = () => path.join(process.cwd(), "files");
