const fs = require("node:fs/promises");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const output = path.join(root, "dist");
const files = ["index.html", "admin.html", "admin.js", "script.js", "styles.css"];

async function build() {
  await fs.mkdir(output, { recursive: true });
  await Promise.all(files.map((file) =>
    fs.copyFile(path.join(root, file), path.join(output, file))
  ));
  console.log(`Copied ${files.length} frontend files to dist.`);
}

build().catch((error) => {
  console.error("Static frontend build failed:", error);
  process.exitCode = 1;
});
