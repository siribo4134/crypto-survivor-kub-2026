import {
  Contract,
  Interface,
  JsonRpcProvider,
  ZeroAddress,
  formatEther,
  parseEther,
  getAddress,
  hexlify,
  isAddress,
  toQuantity,
} from "ethers";
import { history, total } from "./engine.ts";
const rpc = "https://rpc.bitkubchain.io";
const urls = [rpc, "https://rpc.kubchain.io"];
const readers = urls.map(
  (url) =>
    new JsonRpcProvider(url, 96, {
      staticNetwork: true,
      pollingInterval: 12000,
    }),
);
const address = import.meta.env.VITE_GAME_CONTRACT?.trim() || "";
const abi = [
  "function VERSION() view returns(uint8)",
  "function replay(uint8,uint8,bytes) pure returns(uint256)",
  "function submitRun(uint8,uint8,bytes)",
  "function leaderboard() view returns(tuple(address player,uint256 score)[5])",
  "function bestScore(address) view returns(uint256)",
  "event RunVerified(address indexed player,uint8 indexed version,uint8 indexed scenario,uint256 score,uint256 best,uint8 badges)",
];
const iface = new Interface(abi);
type Eip = {
  request: (args: { method: string; params?: any[] }) => Promise<any>;
  on?: (event: string, fn: (...args: any[]) => void) => void;
  removeListener?: (event: string, fn: (...args: any[]) => void) => void;
  disconnect?: () => Promise<void>;
};
let raw: Eip | undefined,
  account = "",
  wc = false;
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
let active = 0,
  nextRead = 0,
  strikes = 0;
const limited = (e: unknown) => /403|429|1006|rate limit/i.test(String(e));
async function read<T>(fn: (p: JsonRpcProvider) => Promise<T>): Promise<T> {
  if (Date.now() < nextRead)
    throw Error("RPC is cooling down. Try checking again in 30 seconds.");
  try {
    const result = await fn(readers[active]);
    strikes = 0;
    return result;
  } catch (e) {
    if (limited(e)) {
      const delay = Math.min(120, 30 * 2 ** strikes++);
      nextRead = Date.now() + delay * 1000;
      active = 1 - active;
      throw Error(
        "KUB RPC is rate limited. Wait " +
          delay +
          " seconds, then check again.",
      );
    }
    throw e;
  }
}
export function requireDeployment() {
  if (!isAddress(address) || address === ZeroAddress)
    throw Error(
      "Mainnet scoring is awaiting contract deployment. Your practice run is saved on this device.",
    );
}
async function discover() {
  const list: { info: { rdns: string }; provider: Eip }[] = [];
  const on = (e: Event) => {
    const detail = (e as CustomEvent).detail;
    if (detail?.provider?.request) list.push(detail);
  };
  window.addEventListener("eip6963:announceProvider", on);
  window.dispatchEvent(new Event("eip6963:requestProvider"));
  await pause(1000);
  window.removeEventListener("eip6963:announceProvider", on);
  const kub = list.find((x) => x.info.rdns === "com.kubwallet")?.provider;
  const metamask = list.find((x) => x.info.rdns === "io.metamask")?.provider;
  const hasConnect = Boolean(import.meta.env.VITE_WALLETCONNECT_PROJECT_ID);
  const choices: [string, Eip | undefined][] = [];
  if (kub) choices.push(["KUB Wallet (extension)", kub]);
  if (hasConnect)
    choices.push(["WalletConnect (KUB Wallet mobile)", undefined]);
  if (metamask && metamask !== kub)
    choices.push(["MetaMask (extension)", metamask]);
  if (choices.length > 1) {
    return new Promise<Eip | undefined>((resolve, reject) => {
      const picker = document.createElement("dialog");
      picker.className = "wallet-picker";
      picker.setAttribute("aria-label", "Choose a wallet");
      const title = document.createElement("h2");
      title.textContent = "Choose a wallet";
      picker.append(title);
      for (const [label, provider] of choices) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        button.addEventListener("click", () => {
          picker.close();
          picker.remove();
          resolve(provider);
        });
        picker.append(button);
      }
      picker.addEventListener("cancel", () => {
        picker.remove();
        reject(Error("Wallet selection cancelled."));
      });
      document.body.append(picker);
      picker.showModal();
    });
  }
  return kub ?? metamask ?? (!hasConnect ? list[0]?.provider : undefined);
}
function clear() {
  for (const event of ["accountsChanged", "chainChanged", "disconnect"])
    raw?.removeListener?.(event, reset);
  raw = undefined;
  account = "";
  wc = false;
}
function reset() {
  clear();
  window.dispatchEvent(new Event("cs-wallet-reset"));
}
export async function disconnect() {
  const p = raw,
    isWC = wc;
  clear();
  if (isWC) await p?.disconnect?.();
}
export async function connect() {
  if (raw && account) return account;
  let p = await discover(),
    isWC = false;
  if (!p) {
    const projectId = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID;
    if (!projectId)
      throw Error(
        "Mobile pairing needs a Reown project ID. Use an injected wallet or continue in practice.",
      );
    const { EthereumProvider } = await import(
      "@walletconnect/ethereum-provider"
    );
    const mobile = await EthereumProvider.init({
      projectId,
      chains: [96],
      rpcMap: { 96: rpc },
      showQrModal: true,
      methods: ["eth_sendTransaction"],
      optionalMethods: [],
      qrModalOptions: {
        explorerRecommendedWalletIds: [
          "014d1c4aaa277b04791ac27433485d1440a6aabbcb6b8228719ed1574eac4472",
        ],
      },
      events: ["accountsChanged", "chainChanged"],
      metadata: {
        name: "Crypto Survivor",
        description: "Verify a simulated market run",
        url: location.origin,
        icons: [location.origin + "/icon-512.png"],
      },
    });
    if (!mobile.session || mobile.session.expiry * 1000 < Date.now())
      await mobile.connect();
    p = mobile as Eip;
    isWC = true;
  }
  const accounts = await p.request({ method: "eth_requestAccounts" });
  if (Number(await p.request({ method: "eth_chainId" })) !== 96) {
    try {
      await p.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: "0x60" }],
      });
    } catch (e) {
      if ((e as { code: number }).code !== 4902) throw e;
      await p.request({
        method: "wallet_addEthereumChain",
        params: [
          {
            chainId: "0x60",
            chainName: "KUB Mainnet",
            rpcUrls: [rpc],
            nativeCurrency: { name: "KUB", symbol: "KUB", decimals: 18 },
            blockExplorerUrls: ["https://www.kubscan.com"],
          },
        ],
      });
    }
  }
  if (!accounts[0] || Number(await p.request({ method: "eth_chainId" })) !== 96)
    throw Error("Select KUB Mainnet (96) in the wallet and reconnect.");
  account = getAddress((await p.request({ method: "eth_accounts" }))[0]);
  raw = p;
  wc = isWC;
  for (const event of ["accountsChanged", "chainChanged", "disconnect"])
    p.on?.(event, reset);
  return account;
}
const encoded = (d: number[]) => hexlify(Uint8Array.from(d));
const key = (runId: string, s: number, d: number[]) =>
  "cs1.proof.96." +
  address.toLowerCase() +
  "." +
  runId +
  "." +
  s +
  "." +
  encoded(d);
type Ticket = { hash: string; player: string };
export type Proof = {
  player: string;
  hash: string;
  score: number;
  best: number;
  achievement: string;
};
const sessionTickets = new Map<string, Ticket>();
export function pending(runId: string, s: number, d: number[]): Ticket | null {
  const k = key(runId, s, d);
  try {
    const t =
      sessionTickets.get(k) ?? JSON.parse(localStorage.getItem(k) || "null");
    return t && /^0x[0-9a-f]{64}$/i.test(t.hash) && isAddress(t.player)
      ? t
      : null;
  } catch {
    return null;
  }
}
async function prepare(s: number, d: number[]) {
  requireDeployment();
  const player = await connect(),
    data = iface.encodeFunctionData("submitRun", [1, s, encoded(d)]);
  return read(async (p) => {
    const contract = new Contract(address, abi, p);
    if (
      Number(await contract.VERSION()) !== 1 ||
      Number(await contract.replay(1, s, encoded(d))) !==
        total(history(s, d)[10])
    )
      throw Error("Contract rules do not match this game.");
    const [gas, price] = await Promise.all([
      p.estimateGas({ from: player, to: address, data }),
      p.send("eth_gasPrice", []),
    ]);
    const limit = import.meta.env.VITE_MAX_SCORE_GAS_KUB || "0.08273638";
    const maxFee = ((gas * 120n) / 100n) * BigInt(price);
    if (maxFee > parseEther(limit) || maxFee > parseEther("0.08273638"))
      throw Error("The estimated score fee exceeds the remaining gas budget.");
    return { gas: (gas * 120n) / 100n, price: BigInt(price), data, player };
  });
}
export async function quote(s: number, d: number[]) {
  const { gas, price } = await prepare(s, d);
  return formatEther(gas * price);
}
export async function submit(runId: string, s: number, d: number[], reviewedFee: string) {
  const prior = pending(runId, s, d);
  if (prior) return confirm(runId, prior, s, d);
  const { gas, price, data, player } = await prepare(s, d);
  if (!reviewedFee || gas * price > parseEther(reviewedFee))
    throw Error("The network fee increased. Review the updated estimate before submitting.");
  if (
    !raw ||
    Number(await raw.request({ method: "eth_chainId" })) !== 96 ||
    getAddress((await raw.request({ method: "eth_accounts" }))[0]) !== player
  )
    throw Error("Wallet changed. Reconnect and review the fee.");
  const hash = await raw.request({
    method: "eth_sendTransaction",
    params: [
      {
        from: player,
        to: address,
        data,
        value: "0x0",
        type: "0x0",
        gas: toQuantity(gas),
        gasPrice: toQuantity(price),
        chainId: "0x60",
      },
    ],
  });
  if (!/^0x[0-9a-f]{64}$/i.test(hash))
    throw Error(
      "Wallet returned no transaction hash. Check wallet activity before retrying.",
    );
  const ticket = { hash, player },
    k = key(runId, s, d);
  sessionTickets.set(k, ticket);
  try {
    localStorage.setItem(k, JSON.stringify(ticket));
  } catch {}
  return confirm(runId, ticket, s, d);
}
export async function confirm(
  runId: string,
  t: Ticket,
  s: number,
  d: number[],
): Promise<Proof> {
  for (let i = 0; i < 11; i++) {
    if (i) await pause(12000);
    if (document.hidden) continue;
    const receipt = await read((p) => p.getTransactionReceipt(t.hash));
    if (!receipt) continue;
    if (receipt.status !== 1) {
      const k = key(runId, s, d);
      sessionTickets.delete(k);
      try {
        localStorage.removeItem(k);
      } catch {}
      throw Error("Transaction reverted. The local run is available to retry.");
    }
    for (const log of receipt.logs) {
      if (log.address.toLowerCase() !== address.toLowerCase()) continue;
      let e;
      try {
        e = iface.parseLog(log);
      } catch {
        continue;
      }
      if (
        e?.name !== "RunVerified" ||
        getAddress(e.args.player) !== getAddress(t.player) ||
        Number(e.args.version) !== 1 ||
        Number(e.args.scenario) !== s ||
        Number(e.args.score) !== total(history(s, d)[10])
      )
        continue;
      const best = Number(
          await read((p) => new Contract(address, abi, p).bestScore(t.player)),
        ),
        mask = Number(e.args.badges);
      const stamps = [1, 2, 4].filter((bit) => mask & bit).length;
      return {
        player: getAddress(t.player),
        hash: t.hash,
        score: Number(e.args.score),
        best,
        achievement:
          stamps +
          "/3 scenario stamps" +
          (mask & 16 ? " · Market legend" : mask & 8 ? " · Cycle rider" : ""),
      };
    }
    throw Error(
      "Receipt found without a matching game event. Inspect the transaction in your wallet.",
    );
  }
  throw Error(
    "Still awaiting confirmation. Use Verify score again to check the saved hash.",
  );
}
export async function leaders() {
  requireDeployment();
  return leadersAt(address);
}
export async function leadersAt(contractAddress: string) {
  if (!isAddress(contractAddress) || contractAddress === ZeroAddress)
    throw Error("Invalid leaderboard contract.");
  const rows = await read((p) => new Contract(contractAddress, abi, p).leaderboard());
  return Array.from(rows as { player: string; score: bigint }[])
    .filter((r) => r.player !== ZeroAddress)
    .map((r) => ({ player: getAddress(r.player), score: Number(r.score) }));
}
