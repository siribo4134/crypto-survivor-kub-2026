// Read the output of pnpm licenses list --prod --json on stdin.
const fs = require("node:fs");
const path = require("node:path");
let input = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", chunk => input += chunk);
process.stdin.on("end", () => {
  const groups = JSON.parse(input);
  const sections = ["Third-party license notices\nPortions © 2025 Reown, Inc. All Rights Reserved"];
  const seen = new Set();
  for (const [license, packages] of Object.entries(groups)) {
    for (const pkg of packages) {
      for (let i = 0; i < pkg.paths.length; i++) {
        const dir = pkg.paths[i];
        const file = fs.readdirSync(dir).find(n => /^(license|licence|copying)(\.|$)/i.test(n));
        const key = pkg.name + "@" + pkg.versions[i];
        if (seen.has(key)) continue;
        seen.add(key);
        let contents = file ? fs.readFileSync(path.join(dir, file), "utf8") : "License identifier: " + license;
        // One upstream MIT notice contains identical sides of an unresolved merge.
        contents = contents.replace(/\r\n/g, "\n")
          .replace(/^<<<<<<<[^\n]*\n([^\n]+)\n=======\n\1\n>>>>>>>[^\n]*/gm, "$1")
          .split("\n").map(line => line.trimEnd()).join("\n");
        sections.push("===== " + key + " =====\n" + contents);
      }
    }
  }
  fs.writeFileSync("public/third-party-licenses.txt", sections.join("\n\n"));
  console.log("Collected notices for " + seen.size + " production packages.");
});
