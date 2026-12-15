// Built only by tests/wallet.cjs. The browser uses an injected local Hardhat
// provider and intercepted RPC. This harness is excluded from the app build.
import * as wallet from "../src/wallet.ts";
if (location.hostname !== "127.0.0.1") throw Error("Local fixture only");
const modal = document.querySelector("#modal");
const decisions = Array(10).fill(3), runId = "local-fixture";
let reviewedFee = "";
const button = (id, label) => '<button data-id="' + id + '">' + label + '</button>';
function show(title, content = "") {
  modal.innerHTML = "<h2>" + title + "</h2>" + content + button("close", "Close");
  if (!modal.open) modal.showModal();
}
async function handle(id) {
  if (id === "close") { modal.close(); return; }
  try {
    if (id === "board") {
      const rows = await wallet.leaders();
      show("Confirmed leaderboard", rows.map(r => (r.score / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })).join(" "));
    } else if (id === "submit") {
      const prior = wallet.pending(runId, 0, decisions);
      if (prior) {
        const proof = await wallet.confirm(runId, prior, 0, decisions);
        show("Confirmed on KUB", proof.hash); return;
      }
      wallet.requireDeployment(); await wallet.connect(); reviewedFee = await wallet.quote(0, decisions);
      show("Verify this run", button("low-fee", "Test stale fee") + button("confirm", "Continue to wallet"));
    } else if (id === "low-fee") {
      await wallet.submit(runId, 0, decisions, "0");
    } else if (id === "confirm") {
      const proof = await wallet.submit(runId, 0, decisions, reviewedFee);
      show("Confirmed on KUB", proof.hash);
    }
  } catch (e) {
    show("Fixture error", '<p id="errmsg"></p>');
    modal.querySelector("#errmsg").textContent = e.message;
  }
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-id]");
  if (b) void handle(b.dataset.id);
});
