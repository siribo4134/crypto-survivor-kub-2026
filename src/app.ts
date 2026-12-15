// Keep Classic isolated so its state and event handlers remain unchanged.
if (new URLSearchParams(location.search).get("mode") === "classic") {
  void import("./main.ts");
} else {
  void import("./neon.ts");
}
if (import.meta.env.PROD && "serviceWorker" in navigator)
  void navigator.serviceWorker.register("/sw.js").catch(() => {});
