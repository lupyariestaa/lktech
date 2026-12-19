/**
 * Menjalankan Firebase Emulator untuk E2E auth dengan Java dari `JAVA_HOME`.
 *
 * `firebase-tools@16+` mewajibkan Java 25+. Di Windows, `java` di PATH bisa
 * masih menunjuk JDK lama meski `JAVA_HOME` sudah JDK 25. Wrapper ini
 * memprioritaskan `$JAVA_HOME/bin` agar `npm run test:e2e:auth` memakai JDK
 * yang benar tanpa mengubah PATH sistem.
 *
 * Dipakai oleh script npm `test:e2e:auth`.
 */

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const javaHome = process.env.JAVA_HOME?.replace(/"/g, "").trim();

if (javaHome) {
  const javaBinDir = path.join(javaHome, "bin");
  const javaBinary = path.join(
    javaBinDir,
    process.platform === "win32" ? "java.exe" : "java",
  );
  if (existsSync(javaBinary)) {
    process.env.PATH = `${javaBinDir}${path.delimiter}${process.env.PATH ?? ""}`;
  }
}

const firebaseBin = path.join(
  root,
  "node_modules",
  "firebase-tools",
  "lib",
  "bin",
  "firebase.js",
);

const result = spawnSync(
  process.execPath,
  [
    firebaseBin,
    "emulators:exec",
    "--only",
    "auth,firestore",
    "--project",
    "lktech-emulator",
    "npm run test:e2e:auth:run",
  ],
  {
    cwd: root,
    env: process.env,
    stdio: "inherit",
  },
);

if (result.error) {
  console.error("[firebase-emulators] gagal menjalankan emulator:", result.error.message);
  process.exit(1);
}

process.exit(result.status ?? 1);
