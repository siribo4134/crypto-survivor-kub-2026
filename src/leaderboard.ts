import { money } from "./engine.ts";

export const MAINNET_GAME_CONTRACT = "0x4aC88757c07a4a3c84Bb2b24205a16f358Fcf18F";

export async function globalLeaderboard() {
  const { leadersAt } = await import("./wallet.ts");
  const rows = await leadersAt(MAINNET_GAME_CONTRACT);
  if (!rows.length) return "<p>No confirmed scores yet.</p>";
  return '<p>Confirmed personal bests · KUB Mainnet</p><ol class="global-leaderboard">' +
    rows.map((row, i) =>
      '<li><b>#' + (i + 1) + '</b><span class="leader-address">' + row.player +
      '</span><strong>' + money(row.score) + '</strong></li>',
    ).join("") + "</ol>";
}
