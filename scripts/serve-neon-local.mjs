// Local review server. It serves the built files on loopback only and stops after two hours.
import { preview } from "vite";

const server = await preview({
  preview: { host: "127.0.0.1", port: 5173, strictPort: true },
});
console.log("Neon City local review: http://127.0.0.1:5173/");
const stop = () => server.httpServer.close(() => process.exit(0));
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
setTimeout(stop, 2 * 60 * 60 * 1000).unref();
