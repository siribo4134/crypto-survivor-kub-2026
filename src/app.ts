// Ranked uses the contract-compatible Neon City arcade.
const params = new URLSearchParams(location.search);
if (params.has("challenge") && params.get("challenge") !== "1") {
  void import("./neon-dynamic.ts");
} else if (params.get("mode") === "ranked") {
  void import("./neon.ts");
} else if (params.get("mode") === "classic") {
  void import("./main.ts");
} else if (params.get("mode") === "legacy" || params.get("challenge") === "1") {
  void import("./neon.ts");
} else {
  void import("./neon-dynamic.ts");
}
if (import.meta.env.PROD && "serviceWorker" in navigator)
  void navigator.serviceWorker.register("/sw.js").catch(() => {});
