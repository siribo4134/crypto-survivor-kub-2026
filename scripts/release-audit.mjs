import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";

// Report file names and rule names only. Never print matched material.
const git = (...args) => execFileSync("git", args, {
  encoding: "utf8", maxBuffer: 100 * 1024 * 1024,
});
const rules = [
  ["private-key header", /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/],
  ["GitHub token", /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})\b/],
  ["npm token", /\bnpm_[A-Za-z0-9]{30,}\b/],
  ["AWS access key", /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
];
const paths = git("ls-files", "-z").split("\0").filter(Boolean);
const hits = [];
for (const path of paths) {
  if (/(^|\/)(\.env(?!\.example$)|.*\.(?:pem|key|p12|pfx)$)/i.test(path)) {
    hits.push([path, "sensitive file name"]);
    continue;
  }
  if (statSync(path).size > 5_000_000 || /\.(?:png|jpg|jpeg|gif|woff2?|ico|zip)$/i.test(path)) continue;
  const data = readFileSync(path, "utf8");
  for (const [name, re] of rules) if (re.test(data)) hits.push([path, name]);
}
const history = git("log", "-p", "--format=", "--no-ext-diff", "main..HEAD");
const historyHits = rules.filter(([, re]) => re.test(history)).map(([name]) => name);
console.log("Tracked files scanned:", paths.length);
console.log("Tracked findings:", JSON.stringify(hits));
console.log("Release-history rule findings:", JSON.stringify(historyHits));
if (hits.length || historyHits.length) process.exitCode = 1;
