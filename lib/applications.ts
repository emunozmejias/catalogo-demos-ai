import fs from "fs/promises";
import path from "path";
import type { Application } from "@/app/types/catalog";

const DATA_DIR = "data";
const DATA_FILE = "applications.json";

function getFilePath(): string {
  return path.join(process.cwd(), DATA_DIR, DATA_FILE);
}

export async function readApplications(): Promise<Application[]> {
  try {
    const filePath = getFilePath();
    const raw = await fs.readFile(filePath, "utf-8");
    const data = JSON.parse(raw) as unknown;
    if (!Array.isArray(data)) return [];
    return data as Application[];
  } catch {
    return [];
  }
}

export async function writeApplications(applications: Application[]): Promise<void> {
  const filePath = getFilePath();
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(
    filePath,
    JSON.stringify(applications, null, 2),
    "utf-8"
  );
}

export function generateId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
