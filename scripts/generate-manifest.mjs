import { readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const supported = new Set([".png", ".svg", ".glb"]);
const ignoredDirs = new Set([".git", "node_modules", ".netlify"]);
const ignoredFiles = new Set(["header-logo.png"]);
const externalAssets = [
  {
    name: "Rock's Burger - Modelo 3D 1.glb",
    title: "Rock's Burger - Modelo 3D 1",
    type: "glb",
    folder: "Google Drive",
    path: "https://drive.google.com/file/d/1F3wjxhrcfP-DlMViEuqIRL72DvHOL22_/view?usp=sharing",
    previewUrl: "https://drive.google.com/uc?export=download&id=1F3wjxhrcfP-DlMViEuqIRL72DvHOL22_",
    size: 0,
    sizeLabel: "Arquivo pesado",
    external: true,
    updatedAt: null
  },
  {
    name: "Rock's Burger - Modelo 3D 2.glb",
    title: "Rock's Burger - Modelo 3D 2",
    type: "glb",
    folder: "Google Drive",
    path: "https://drive.google.com/file/d/1s-r_k3HcLHRahj-DkLtu4FgAX6i_Scyk/view?usp=sharing",
    previewUrl: "https://drive.google.com/uc?export=download&id=1s-r_k3HcLHRahj-DkLtu4FgAX6i_Scyk",
    size: 0,
    sizeLabel: "Arquivo pesado",
    external: true,
    updatedAt: null
  }
];

function encodePath(filePath) {
  return filePath
    .split(path.sep)
    .map((part) => encodeURIComponent(part))
    .join("/");
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value.toFixed(value >= 10 ? 1 : 2)} ${units[unitIndex]}`;
}

function titleFromName(name) {
  return path.basename(name, path.extname(name)).replace(/\s+/g, " ").trim();
}

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    if (entry.name.startsWith(".") && entry.name !== ".well-known") continue;

    const fullPath = path.join(dir, entry.name);
    const relativePath = path.relative(root, fullPath);

    if (entry.isDirectory()) {
      if (ignoredDirs.has(entry.name)) continue;
      files.push(...(await walk(fullPath)));
      continue;
    }

    if (!entry.isFile()) continue;

    const extension = path.extname(entry.name).toLowerCase();
    if (ignoredFiles.has(entry.name)) continue;
    if (!supported.has(extension)) continue;

    const fileStat = await stat(fullPath);
    const folder = path.dirname(relativePath);

    files.push({
      name: entry.name,
      title: titleFromName(entry.name),
      type: extension.slice(1),
      folder: folder === "." ? "Raiz" : folder,
      path: encodePath(relativePath),
      size: fileStat.size,
      sizeLabel: formatBytes(fileStat.size),
      updatedAt: fileStat.mtime.toISOString()
    });
  }

  return files;
}

const assets = [...(await walk(root)), ...externalAssets].sort((a, b) => {
  const typeOrder = { svg: 0, png: 1, glb: 2 };
  return (
    typeOrder[a.type] - typeOrder[b.type] ||
    a.folder.localeCompare(b.folder, "pt-BR", { numeric: true }) ||
    a.name.localeCompare(b.name, "pt-BR", { numeric: true })
  );
});

const manifest = {
  project: "Rock's Burger",
  generatedAt: new Date().toISOString(),
  assets
};

await writeFile(
  path.join(root, "asset-manifest.json"),
  `${JSON.stringify(manifest, null, 2)}\n`,
  "utf8"
);

console.log(`Manifest generated with ${assets.length} asset(s).`);
