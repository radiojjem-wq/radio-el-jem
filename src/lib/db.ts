import fs from "node:fs";
import path from "node:path";
import { RadioDatabase } from "@/types/radio";
import { SEED_DATABASE } from "@/lib/seed";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");

function ensureDatabaseFile(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const tmpPath = `${DB_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(SEED_DATABASE, null, 2), "utf-8");
    fs.renameSync(tmpPath, DB_PATH);
  }
}

export function readDatabase(): RadioDatabase {
  ensureDatabaseFile();
  try {
    const raw = fs.readFileSync(DB_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<RadioDatabase>;
    return {
      live: { ...SEED_DATABASE.live, ...(parsed.live ?? {}) },
      announcement: { ...SEED_DATABASE.announcement, ...(parsed.announcement ?? {}) },
      settings: { ...SEED_DATABASE.settings, ...(parsed.settings ?? {}) },
      schedule: Array.isArray(parsed.schedule) ? parsed.schedule : SEED_DATABASE.schedule,
      replays: Array.isArray(parsed.replays) ? parsed.replays : SEED_DATABASE.replays,
      team: Array.isArray(parsed.team) ? parsed.team : SEED_DATABASE.team,
    };
  } catch {
    return structuredClone(SEED_DATABASE);
  }
}

export function writeDatabase(nextDb: RadioDatabase): RadioDatabase {
  ensureDatabaseFile();
  const tmpPath = `${DB_PATH}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(nextDb, null, 2), "utf-8");
  fs.renameSync(tmpPath, DB_PATH);
  return nextDb;
}

export function updateDatabase(updater: (current: RadioDatabase) => RadioDatabase): RadioDatabase {
  const current = readDatabase();
  const updated = updater(structuredClone(current));
  return writeDatabase(updated);
}
