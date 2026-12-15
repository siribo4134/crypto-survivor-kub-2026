const path = require("node:path");
const state = path.resolve(".tools/hardhat");
for (const key of [
  "APPDATA",
  "LOCALAPPDATA",
  "XDG_CONFIG_HOME",
  "XDG_DATA_HOME",
  "XDG_CACHE_HOME",
])
  process.env[key] = state;
process.env.HARDHAT_DISABLE_TELEMETRY_PROMPT = "true";
require("hardhat/internal/cli/cli");
