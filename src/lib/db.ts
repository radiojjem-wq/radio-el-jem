import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { RadioDatabase } from "@/types/radio";
import { SEED_DATABASE } from "@/lib/seed";

function getDbPath(): string {
  if (process.env.VERCEL) {
    return path.join(os.tmpdir(), "radio-el-jem-db.json");
  }
  const localPath = path.join(process.cwd(), "data", "db.json");
  try {
    const dir = path.dirname(localPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    return localPath;
  } catch {
    return path.join(os.tmpdir(), "radio-el-jem-db.json");
  }
}

export function readDatabase(): RadioDatabase {
  const dbPath = getDbPath();
  try {
    if (fs.existsSync(dbPath)) {
      const raw = fs.readFileSync(dbPath, "utf-8");
      const parsed = JSON.parse(raw) as Partial<RadioDatabase>;
      return {
        live: { ...SEED_DATABASE.live, ...(parsed.live ?? {}) },
        announcement: { ...SEED_DATABASE.announcement, ...(parsed.announcement ?? {}) },
        settings: { ...SEED_DATABASE.settings, ...(parsed.settings ?? {}) },
        schedule: Array.isArray(parsed.schedule) ? parsed.schedule : SEED_DATABASE.schedule,
        replays: Array.isArray(parsed.replays) ? parsed.replays : SEED_DATABASE.replays,
        team: Array.isArray(parsed.team) ? parsed.team : SEED_DATABASE.team,
      };
    }
  } catch {
    // Données par défaut
  }
  return structuredClone(SEED_DATABASE);
}

export function writeDatabase(nextDb: RadioDatabase): RadioDatabase {
  const dbPath = getDbPath();
  try {
    fs.writeFileSync(dbPath, JSON.stringify(nextDb, null, 2), "utf-8");
  } catch {
    // Ignore sur système en lecture seule
  }
  return nextDb;
}

export function updateDatabase(updater: (current: RadioDatabase) => RadioDatabase): RadioDatabase {
  const current = readDatabase();
  const updated = updater(structuredClone(current));
  return writeDatabase(updated);
}
