import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "..", "data");
const ACK_PATH = path.join(DATA_DIR, "acks.json");
const SNAPSHOT_PATH = path.join(DATA_DIR, "snapshot.json");

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

export function readAcks() {
  ensureDataDir();
  if (!fs.existsSync(ACK_PATH)) return {};
  try {
    return JSON.parse(fs.readFileSync(ACK_PATH, "utf8"));
  } catch {
    return {};
  }
}

/**
 * @param {string} key
 */
export function ackIssue(key) {
  ensureDataDir();
  const acks = readAcks();
  acks[key] = new Date().toISOString();
  fs.writeFileSync(ACK_PATH, JSON.stringify(acks, null, 2));
  return acks;
}

/**
 * @param {string} key
 */
export function unackIssue(key) {
  const acks = readAcks();
  delete acks[key];
  fs.writeFileSync(ACK_PATH, JSON.stringify(acks, null, 2));
  return acks;
}

export function readSnapshot() {
  ensureDataDir();
  if (!fs.existsSync(SNAPSHOT_PATH)) return null;
  try {
    return JSON.parse(fs.readFileSync(SNAPSHOT_PATH, "utf8"));
  } catch {
    return null;
  }
}

/**
 * @param {any} snapshot
 */
export function writeSnapshot(snapshot) {
  ensureDataDir();
  fs.writeFileSync(SNAPSHOT_PATH, JSON.stringify(snapshot, null, 2));
  return snapshot;
}

export { SNAPSHOT_PATH, ACK_PATH, DATA_DIR };
