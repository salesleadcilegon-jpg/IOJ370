import fs from "node:fs";
import path from "node:path";
import url from "node:url";
import zlib from "node:zlib";

interface BundleEntry {
  archivePath: string;
  data: Buffer;
  mtime: Date;
}

const EXCLUDED_ATTACHMENT_NAMES = new Set([
  "Code_3b4dba50.txt",
  "index_bc8cc165.html",
  ".env",
  ".env.local",
  ".DS_Store",
  "Thumbs.db",
]);

const ROOT_FILES_TO_INCLUDE: Array<{ diskName: string; archiveName: string }> = [
  { diskName: "index.html", archiveName: "index.html" },
  { diskName: "package.json", archiveName: "package.json" },
  { diskName: "tsconfig.json", archiveName: "tsconfig.json" },
  { diskName: "vite.config.ts", archiveName: "vite.config.ts" },
  { diskName: "vercel.json", archiveName: "vercel.json" },
  { diskName: ".env.example", archiveName: ".env.example" },
  { diskName: "gitignore", archiveName: ".gitignore" },
  { diskName: "metadata.json", archiveName: "metadata.json" },
  { diskName: "index.css", archiveName: "index.css" },
  { diskName: "server.ts", archiveName: "server.ts" },
];

const DIRS_TO_INCLUDE = ["gas", "api", "src", "client", "public"];

const DEPLOY_GUIDE_MD = `# ISLAND OF J370 — Panduan Deploy GAS, GitHub & Vercel

## 1. Google Apps Script (GAS)
1. Buka Google Spreadsheet J370 Anda (\`1IYmMuAvt0JItSuyYkU1gHkAqxPUvssrznUNp06JBg38\`).
2. Klik menu **Extensions -> Apps Script**.
3. Hapus isi \`Code.gs\` yang lama, lalu salin-tempel seluruh isi file **\`gas/Code.gs\`** dari paket ZIP ini.
4. Simpan (**Ctrl+S**), lalu jalankan fungsi **\`installMasterPenjualanTrigger\`** sekali jika ingin trigger otomatis.
5. Klik **Deploy -> New deployment** (atau **Manage deployments -> Edit -> New version**):
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Salin URL Web App (\`https://script.google.com/macros/s/.../exec\`) dan pastikan sama dengan \`APPS_SCRIPT_URL\` di \`index.html\` / Environment Variable Vercel.

## 2. Upload ke GitHub
1. Buat repository baru (atau buka repository existing) di GitHub.
2. Upload seluruh folder & file hasil ekstrak ZIP ini ke branch \`main\` (kecuali \`gas/\` jika tidak diperlukan di Vercel, tapi aman ikut disimpan di repo):
   - \`index.html\`, \`package.json\`, \`tsconfig.json\`, \`vite.config.ts\`, \`vercel.json\`, \`server.ts\`, \`.gitignore\`
   - Folder \`api/\`, \`src/\`, \`client/\`, \`public/\`, \`gas/\`
3. Atau via Git CLI:
   \`\`\`bash
   git init
   git add .
   git commit -m "Update Island of J370 dashboard"
   git branch -M main
   git push -u origin main
   \`\`\`

## 3. Deploy ke Vercel
1. Login ke Vercel -> **Add New -> Project** -> pilih repository GitHub Anda.
2. Framework Preset biarkan otomatis (**Vite**) karena \`vercel.json\` sudah mengatur:
   - Build Command: \`npm run build\`
   - Output Directory: \`dist\`
   - API Serverless Rewrite: \`/api/*\` -> \`/api/index.ts\`
3. (Opsional) Tambahkan Environment Variable di Vercel Settings:
   - \`APPS_SCRIPT_URL\` = URL Web App GAS Anda
   - \`CREATOR_HMAC_SECRET\` = string acak rahasia untuk token login
   - \`MANAGER_PASSCODE\` = passcode login Akun Manager (opsional)
4. Klik **Deploy** dan buka domain Vercel Anda.
`;

function getSafeCurrentDir(): string {
  try {
    const metaUrl = import.meta?.url;
    if (typeof metaUrl === "string" && metaUrl.startsWith("file:")) {
      return path.dirname(url.fileURLToPath(metaUrl));
    }
  } catch {
    // Ignore when bundled to CJS where import.meta.url is undefined
  }
  if (typeof __dirname === "string" && __dirname) {
    return __dirname;
  }
  return process.cwd();
}

function resolveWorkspaceRoot(): string {
  const cwdCandidate = process.cwd();
  if (fs.existsSync(path.join(cwdCandidate, "package.json"))) {
    return cwdCandidate;
  }
  return path.resolve(getSafeCurrentDir(), "..");
}

function shouldExcludeFile(fileName: string): boolean {
  if (EXCLUDED_ATTACHMENT_NAMES.has(fileName)) return true;
  if (/^Screenshot_/i.test(fileName)) return true;
  if (fileName.startsWith(".env") && fileName !== ".env.example") return true;
  return false;
}

function collectDirFiles(
  rootDir: string,
  relDir: string,
  out: BundleEntry[],
): void {
  const absDir = path.join(rootDir, relDir);
  if (!fs.existsSync(absDir)) return;
  const entries = fs.readdirSync(absDir, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));

  for (const ent of entries) {
    if (
      ent.name === "node_modules" ||
      ent.name === "dist" ||
      ent.name === ".git" ||
      ent.name === ".aistudio"
    ) {
      continue;
    }
    const relPath = path.posix.join(relDir.replace(/\\/g, "/"), ent.name);
    const absPath = path.join(absDir, ent.name);
    if (ent.isDirectory()) {
      collectDirFiles(rootDir, relPath, out);
    } else if (ent.isFile() && !shouldExcludeFile(ent.name)) {
      const stat = fs.statSync(absPath);
      out.push({
        archivePath: relPath,
        data: fs.readFileSync(absPath),
        mtime: stat.mtime,
      });
    }
  }
}

const CRC32_TABLE = (() => {
  const tbl = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    tbl[i] = c >>> 0;
  }
  return tbl;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC32_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function toDosTimeDate(date: Date): { dosTime: number; dosDate: number } {
  const y = Math.max(1980, Math.min(2107, date.getFullYear()));
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const hh = date.getHours();
  const mm = date.getMinutes();
  const ss = Math.floor(date.getSeconds() / 2);
  const dosTime = ((hh & 0x1f) << 11) | ((mm & 0x3f) << 5) | (ss & 0x1f);
  const dosDate = (((y - 1980) & 0x7f) << 9) | ((m & 0x0f) << 5) | (d & 0x1f);
  return { dosTime, dosDate };
}

function buildZipArchive(entries: BundleEntry[]): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.archivePath, "utf8");
    const raw = entry.data;
    const rawCrc = crc32(raw);
    const { dosTime, dosDate } = toDosTimeDate(entry.mtime);

    let method = 0;
    let payload = raw;
    if (raw.length >= 32) {
      const deflated = zlib.deflateRawSync(raw, { level: 6 });
      if (deflated.length < raw.length) {
        method = 8;
        payload = deflated;
      }
    }

    const localHeader = Buffer.alloc(30 + nameBuf.length);
    localHeader.writeUInt32LE(0x04034b50, 0); // Local file header signature
    localHeader.writeUInt16LE(20, 4); // Version needed (2.0)
    localHeader.writeUInt16LE(0x0800, 6); // UTF-8 filename flag
    localHeader.writeUInt16LE(method, 8);
    localHeader.writeUInt16LE(dosTime, 10);
    localHeader.writeUInt16LE(dosDate, 12);
    localHeader.writeUInt32LE(rawCrc, 14);
    localHeader.writeUInt32LE(payload.length, 18);
    localHeader.writeUInt32LE(raw.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28); // Extra length
    nameBuf.copy(localHeader, 30);

    localParts.push(localHeader, payload);

    const centralHeader = Buffer.alloc(46 + nameBuf.length);
    centralHeader.writeUInt32LE(0x02014b50, 0); // Central directory signature
    centralHeader.writeUInt16LE(20, 4); // Version made by
    centralHeader.writeUInt16LE(20, 6); // Version needed
    centralHeader.writeUInt16LE(0x0800, 8); // UTF-8 flag
    centralHeader.writeUInt16LE(method, 10);
    centralHeader.writeUInt16LE(dosTime, 12);
    centralHeader.writeUInt16LE(dosDate, 14);
    centralHeader.writeUInt32LE(rawCrc, 16);
    centralHeader.writeUInt32LE(payload.length, 20);
    centralHeader.writeUInt32LE(raw.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30); // Extra length
    centralHeader.writeUInt16LE(0, 32); // Comment length
    centralHeader.writeUInt16LE(0, 34); // Disk number start
    centralHeader.writeUInt16LE(0, 36); // Internal attrs
    centralHeader.writeUInt32LE(0, 38); // External attrs
    centralHeader.writeUInt32LE(offset, 42); // Relative offset of local header
    nameBuf.copy(centralHeader, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + payload.length;
  }

  const centralDirBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0); // End of central directory signature
  eocd.writeUInt16LE(0, 4); // Number of this disk
  eocd.writeUInt16LE(0, 6); // Disk where central dir starts
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralDirBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20); // Comment length

  return Buffer.concat([...localParts, centralDirBuf, eocd]);
}

export function buildProjectDeployZip(): Buffer {
  const rootDir = resolveWorkspaceRoot();
  const entries: BundleEntry[] = [];
  const now = new Date();

  entries.push({
    archivePath: "README_DEPLOY_GAS_GITHUB_VERCEL.md",
    data: Buffer.from(DEPLOY_GUIDE_MD, "utf8"),
    mtime: now,
  });

  for (const rf of ROOT_FILES_TO_INCLUDE) {
    const absPath = path.join(rootDir, rf.diskName);
    if (!fs.existsSync(absPath)) continue;
    const stat = fs.statSync(absPath);
    if (!stat.isFile()) continue;
    entries.push({
      archivePath: rf.archiveName,
      data: fs.readFileSync(absPath),
      mtime: stat.mtime,
    });
  }

  for (const dirName of DIRS_TO_INCLUDE) {
    collectDirFiles(rootDir, dirName, entries);
  }

  return buildZipArchive(entries);
}
