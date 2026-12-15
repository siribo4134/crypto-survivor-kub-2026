// Loopback-only wallet review. The server performs read-only RPC calls.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { Interface, isAddress, formatEther, parseEther } = require("ethers");
const network = process.argv[2];
if (!["testnet", "mainnet"].includes(network))
  throw Error("Choose testnet or mainnet explicitly.");
const chain = network === "mainnet" ? 96 : 25925;
const rpc =
  chain === 96
    ? "https://rpc.bitkubchain.io"
    : "https://rpc-testnet.bitkubchain.io";
const mode = process.argv[3] || "deploy";
const address = process.argv[4];
if (
  !["deploy", "score"].includes(mode) ||
  (mode === "score" && !isAddress(address))
)
  throw Error(
    "Use deploy:wallet <testnet|mainnet> [score <contract-address>].",
  );
const artifact = JSON.parse(
  fs.readFileSync(
    path.join(
      __dirname,
      "../artifacts/contracts/CryptoSurvivor.sol/CryptoSurvivor.json",
    ),
  ),
);
const iface = new Interface(artifact.abi);
const data =
  mode === "deploy"
    ? artifact.bytecode
    : iface.encodeFunctionData("submitRun", [1, 0, "0x03030303030303030303"]);
async function call(method, params) {
  const response = await fetch(rpc, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok)
    throw Error("RPC HTTP " + response.status + ". Wait before retrying.");
  const json = await response.json();
  if (json.error) throw Error(json.error.message);
  return json.result;
}
const page = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Crypto Survivor wallet review</title>
<h1>Crypto Survivor V1 · ${network}</h1>
<p>Chain ${chain} · ${mode === "deploy" ? "Contract creation" : "Score verification"} · 0 KUB transfer</p>
<button id="review">Connect and review estimate</button>
<button disabled id="sign">Approve in wallet</button>
<button id="check" disabled>Check receipt</button><pre id="out" role="status"></pre>
<script>
const chain=${chain};
let selected, wallet, hash;
const providers=[];
window.addEventListener('eip6963:announceProvider',e=>providers.push(e.detail));
async function provider(){
 window.dispatchEvent(new Event('eip6963:requestProvider'));
 await new Promise(r=>setTimeout(r,1000));
 return providers.find(p=>p.info?.rdns==='com.kubwallet')?.provider || window.ethereum;
}
async function api(route,body){
 const r=await fetch(route,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
 const j=await r.json();if(!r.ok)throw Error(j.error);return j;
}
async function prepare(){
 wallet ||= await provider();
 if(!wallet)throw Error('Open in a wallet-enabled browser.');
 const [from]=await wallet.request({method:'eth_requestAccounts'});
 if(Number(await wallet.request({method:'eth_chainId'}))!==chain)
  throw Error('Select chain '+chain+' in your wallet and review again.');
 return api('/prepare',{from});
}
review.onclick=async()=>{try{
 selected=await prepare();out.textContent='Signer '+selected.from+'\\nEstimated gas budget '+selected.cost+' KUB';sign.disabled=false;
}catch(e){out.textContent=e.message;sign.disabled=true;}};
sign.onclick=async()=>{sign.disabled=true;try{
 const tx=await prepare();
 if(JSON.stringify(tx)!==JSON.stringify(selected))throw Error('Estimate or account changed. Review again.');
 const {cost,...request}=tx;
 hash=await wallet.request({method:'eth_sendTransaction',params:[request]});
 out.textContent='Submitted '+hash;check.disabled=false;review.disabled=true;
}catch(e){out.textContent=e.message;}};
check.onclick=async()=>{try{out.textContent=JSON.stringify(await api('/receipt',{hash}),null,2);}catch(e){out.textContent=e.message;}};
</script>`;
const server = http.createServer(async (req, res) => {
  const host = "127.0.0.1:" + server.address().port;
  const json = (status, value) =>
    res
      .writeHead(status, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      })
      .end(JSON.stringify(value));
  if (
    req.headers.host !== host ||
    (req.headers.origin && req.headers.origin !== "http://" + host)
  )
    return json(403, { error: "Local access only." });
  if (req.method === "GET" && req.url === "/")
    return res
      .writeHead(200, {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Frame-Options": "DENY",
      })
      .end(page);
  if (req.method !== "POST" || !["/prepare", "/receipt"].includes(req.url))
    return json(404, { error: "Unknown route." });
  try {
    let body = "";
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 1024) throw Error("Request too large.");
    }
    const input = JSON.parse(body);
    if (Number(await call("eth_chainId", [])) !== chain)
      throw Error("RPC chain mismatch.");
    if (req.url === "/receipt") {
      if (!/^0x[0-9a-f]{64}$/i.test(input.hash)) throw Error("Invalid hash.");
      const receipt = await call("eth_getTransactionReceipt", [input.hash]);
      if (!receipt) return json(200, { status: "Pending", hash: input.hash });
      const events = [];
      for (const log of receipt.logs || []) {
        if (
          mode !== "score" ||
          log.address.toLowerCase() !== address.toLowerCase()
        )
          continue;
        try {
          const event = iface.parseLog(log);
          if (event?.name === "RunVerified")
            events.push({
              player: event.args.player,
              scoreCents: String(event.args.score),
            });
        } catch {}
      }
      return json(200, {
        status: receipt.status === "0x1" ? "Success" : "Failed",
        hash: input.hash,
        contractAddress: receipt.contractAddress,
        events,
        explorer:
          (chain === 96
            ? "https://www.kubscan.com"
            : "https://testnet.kubscan.com") +
          "/tx/" +
          input.hash,
      });
    }
    if (!isAddress(input.from)) throw Error("Invalid signer.");
    if (mode === "score") {
      const code = await call("eth_getCode", [address, "latest"]);
      if (code === "0x") throw Error("No contract at this address.");
      const version = await call("eth_call", [
        { to: address, data: iface.encodeFunctionData("VERSION") },
        "latest",
      ]);
      if (iface.decodeFunctionResult("VERSION", version)[0] !== 1n)
        throw Error("Contract version mismatch.");
    }
    const tx = {
      from: input.from,
      data,
      value: "0x0",
      ...(mode === "score" ? { to: address } : {}),
    };
    const price = await call("eth_gasPrice", []);
    const estimate = await call("eth_estimateGas", [
      { ...tx, gasPrice: price },
    ]);
    const gas = (BigInt(estimate) * 120n) / 100n;
    if (chain === 96 && mode === "deploy") {
      // Reserve the locally measured first-score gas plus the same review buffer.
      const scoreReserve = 121853n * 120n / 100n * BigInt(price);
      if (gas * BigInt(price) + scoreReserve > parseEther("0.1"))
        throw Error("Deployment and score estimate exceed the 0.1 KUB total budget. Stop for review.");
    }
    return json(200, {
      ...tx,
      type: "0x0",
      gasPrice: price,
      gas: "0x" + gas.toString(16),
      chainId: "0x" + chain.toString(16),
      cost: formatEther(gas * BigInt(price)),
    });
  } catch (error) {
    return json(400, { error: error.message });
  }
});
server.listen(0, "127.0.0.1", () =>
  console.log(
    "Wallet review at http://127.0.0.1:" +
      server.address().port +
      "/ · Ctrl+C to close",
  ),
);
