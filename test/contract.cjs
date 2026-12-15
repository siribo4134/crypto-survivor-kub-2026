const assert = require("node:assert/strict");
const hre = require("hardhat");
const { BrowserProvider, ContractFactory, hexlify } = require("ethers");
describe("Crypto Survivor V1 · Istanbul", function () {
  let game, provider, engine;
  before(async () => {
    engine = await import("../src/engine.ts");
    provider = new BrowserProvider(hre.network.provider);
    const artifact = await hre.artifacts.readArtifact("CryptoSurvivor");
    game = await new ContractFactory(
      artifact.abi,
      artifact.bytecode,
      await provider.getSigner(),
    ).deploy({ type: 0, gasPrice: 1000000000n });
    await game.waitForDeployment();
  });
  const bytes = (a) => hexlify(Uint8Array.from(a));
  it("replays all actions, scenarios and mixed runs with browser cent-for-cent parity", async () => {
    let seed = 12345;
    for (let s = 0; s < 3; s++) {
      const paths = Array.from({ length: 4 }, (_, a) => Array(10).fill(a));
      for (let k = 0; k < 24; k++)
        paths.push(
          Array.from(
            { length: 10 },
            () =>
              ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) >>> 24) %
              4,
          ),
        );
      for (const path of paths)
        assert.equal(
          await game.replay(1, s, bytes(path)),
          BigInt(engine.total(engine.history(s, path)[10])),
        );
    }
    assert.equal(await game.replay(1, 0, bytes(Array(10).fill(1))), 100000n);
    assert.equal(await game.replay(1, 0, bytes(Array(10).fill(3))), 110459n);
  });
  it("rejects wrong versions, scenarios, lengths and actions", async () => {
    for (const [v, s, a] of [
      [2, 0, Array(10).fill(1)],
      [1, 3, Array(10).fill(1)],
      [1, 1, [1]],
      [1, 1, Array(11).fill(0)],
      [1, 0, Array(10).fill(4)],
    ])
      await assert.rejects(game.replay(v, s, bytes(a)));
  });
  it("ties, improvement, evictions and repeat submissions keep a unique top five and permanent badges", async () => {
    const hold = bytes(Array(10).fill(1)),
      farm = bytes(Array(10).fill(3));
    for (let i = 0; i < 7; i++)
      await (
        await game.connect(await provider.getSigner(i)).submitRun(1, 0, hold)
      ).wait();
    const signer = await provider.getSigner(6),
      player = await signer.getAddress();
    const winning = bytes([0, 3, 0, 3, 0, 1, 0, 3, 0, 3]);
    const receipt = await (
      await game.connect(signer).submitRun(1, 1, farm)
    ).wait();
    const event = game.interface.parseLog(receipt.logs[0]);
    assert.equal(event.name, "RunVerified");
    assert.equal(event.args.player, player);
    await (await game.connect(signer).submitRun(1, 0, winning)).wait();
    await (await game.connect(signer).submitRun(1, 2, hold)).wait();
    const board = await game.leaderboard(),
      best = await game.bestScore(player);
    assert.equal(board[0].player, player);
    assert.equal(board[0].score, best);
    assert.ok(best >= 150000n);
    assert.equal(await game.achievements(player), 31n);
    assert.equal(new Set(board.map((e) => e.player)).size, 5);
    assert.equal(
      board[1].player,
      await (await provider.getSigner(0)).getAddress(),
    );
  });
});
