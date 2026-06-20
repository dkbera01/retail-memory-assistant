import fs from "fs/promises";
await fs.cp("src/data", "dist/data", { recursive: true });
