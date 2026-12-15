// Keep the contract-compatible terminal and legacy challenge links isolated.
const params = new URLSearchParams(location.search);
if (params.has("challenge") && params.get("challenge") !== "1") {
  void import("./neon-dynamic.ts");
} else if (params.get("mode") === "classic" || params.get("mode") === "ranked") {
  void import("./main.ts");
} else if (params.get("mode") === "legacy" || params.get("challenge") === "1") {
  void import("./neon.ts");
} else {
  void import("./neon-dynamic.ts");
}
if (import.meta.env.PROD && "serviceWorker" in navigator)
  void navigator.serviceWorker.register("/sw.js").catch(() => {});
