// Only used by tests/deploy.cjs. No public RPC requests are made.
global.fetch = async (url, options) => {
  const chain = String(url).includes("testnet") ? 25925 : 96;
  const request = JSON.parse(options.body);
  const results = {
    eth_chainId: "0x" + chain.toString(16),
    eth_gasPrice: "0x6fc23ac00",
    eth_estimateGas: "0x90000",
    eth_getCode: "0x1234",
    eth_call: "0x" + "0".repeat(63) + "1",
    eth_getTransactionReceipt: {
      status: "0x1",
      contractAddress: null,
      logs: [],
    },
  };
  if (!(request.method in results)) throw Error("Unexpected RPC method");
  return {
    ok: true,
    json: async () => ({
      jsonrpc: "2.0",
      id: 1,
      result: results[request.method],
    }),
  };
};
