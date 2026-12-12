---
description: >-
  Connection details for Aglais, the Quip test network: how to identify the
  chain, its EVM and Substrate endpoints, the faucet, and the explorers.
icon: network-wired
---

# Aglais Test Network

Aglais is the Quip test network. Its token, AGLS, is a test token with no value, and test network balances can be reset. Endpoints can move between releases; [aglais.quip.network](https://aglais.quip.network) publishes the current ones.

## Identify the chain by its genesis hash

Check the genesis hash, not the chain ID. This is the Substrate genesis hash, returned by `chain_getBlockHash(0)` on the Substrate JSON-RPC; the EVM JSON-RPC reports a different hash for block 0, so compare against the Substrate value:

```
0xc7145a3f75f272fd19d27cf4466567f6fd893b87098d6b604078d467590b0e54
```

Aglais was relaunched from a new genesis on runtime spec 120 in November 2026, after an earlier relaunch on runtime 119 in October 2026. The EVM chain ID, 20033 (`0x4e41`), is the same on the current chain, on the earlier Aglais chains, and on the retired test network before them, so a chain ID check can pass against the wrong network. The chain spec's `id` field is also still `quip_testnet`; it names the on-disk database path.

## EVM endpoint

Use these values to add the network to an EVM wallet or tool:

| Setting | Value |
| --- | --- |
| Network name | Aglais Testnet (Quip Network) |
| RPC URL | `https://evm-rpc.aglais.quip.network` (HTTPS, port 443) |
| Chain ID | `20033` (`0x4e41`) |
| Currency symbol | AGLS, 18 decimals |
| Gas price | 1 gwei |
| Block explorer | [explorer.aglais.quip.network](https://explorer.aglais.quip.network) |

The EVM runs on `pallet-revive`, and its history starts at block 0.

## How the EVM differs from Ethereum

Because the EVM runs on `pallet-revive`, a few things behave differently from Ethereum:

* **Gas units are not Ethereum's.** `eth_estimateGas` for a plain transfer returns well over a million gas rather than 21,000, and estimates for deploying even a tiny contract run to hundreds of millions of gas. Always estimate gas; do not hard-code limits.
* **The block gas limit is a placeholder.** Blocks report `gasLimit` as `0xffffffffffffffff`.
* **Some methods are not served.** `txpool_status` and `eth_getProof` return `-32601 Method not found`, so tools that depend on `eth_getProof`, such as `cast codehash`, fail. To compare deployed code, hash it instead: `cast keccak $(cast code <address> --rpc-url https://evm-rpc.aglais.quip.network)`.

## Substrate endpoint

| Setting | Value |
| --- | --- |
| HTTPS JSON-RPC | `https://bootnode-1.aglais.quip.network:20049/rpc` (also `bootnode-2` and `bootnode-3`) |
| WebSocket JSON-RPC | `wss://bootnode-1.aglais.quip.network:20049/rpc` (also `bootnode-2` and `bootnode-3`) |
| SS58 prefix | 42 |
| Token | AGLS, 12 decimals (1 AGLS is 1,000,000,000,000 planck) |
| Chain spec | [`aglais-network.json`](https://gitlab.com/quip.network/nodes.quip.network/-/tree/main/chain-specs?ref_type=heads), with a `.sha256` beside it |

The public endpoints allow cross-origin requests, so a browser can call them directly. Once you [run your own node](../nodes/run-a-node-testnet.md) with the compose stack or the node manager, it serves the same API at `http://localhost:20049/rpc` (`https://<your hostname>/rpc` with TLS); a node you build and run directly listens on `ws://127.0.0.1:9944`.

AGLS uses 12 decimals on the Substrate side and 18 on the EVM side, so convert amounts when you move between the two.

## Substrate signatures and metadata

Substrate transactions on Aglais carry a hybrid signature, `HybridTxSignature` (sr25519 plus FN-DSA-512), which stock signers such as polkadot.js and Python's `substrate-interface` cannot produce. In Python, `pip install "xquad[quip]"` installs the `quip-signer` extension, and `SolverQuip` uses it to sign its transactions.

Reading the chain with Python's stock `substrate-interface` client also fails: the runtime serves Metadata V16, and `substrate-interface` decodes at most V14. `xqsa.quip.metadata.connect()` returns a `substrate-interface` client that requests V14 metadata instead:

```python
from xqsa.quip.metadata import connect

substrate = connect("wss://bootnode-1.aglais.quip.network:20049/rpc")
account = substrate.query("System", "Account", ["<your SS58 address>"])
print(account.value["data"]["free"])  # in planck
```

## Faucet

The faucet sends 10 AGLS per request:

```sh
curl -X POST https://faucet.aglais.quip.network/request \
  -H 'Content-Type: application/json' \
  -d '{"dest": "<your address>"}'
```

The destination can be an SS58 address, a `0x`-prefixed 64-character hex account ID, or a `0x`-prefixed 40-character EVM address. Call it from a terminal or a server, or use the form on [aglais.quip.network](https://aglais.quip.network/#faucet), which requests a drip for you. [Fund your account from the faucet](../compute/submit-a-job.md#fund-your-account-from-the-faucet) explains the error responses.

## Explorers

| Explorer | Use it for |
| --- | --- |
| [explorer.aglais.quip.network](https://explorer.aglais.quip.network) | EVM blocks, transactions, and addresses |
| [Subscan](https://subscan.aglais.quip.network) | Substrate accounts and extrinsics |
| [Polkadot.js portal](https://portal.aglais.quip.network) | Extrinsics, storage, and chain state |

## What is not on Aglais

The Quip Account and QuipSwap contracts are not deployed on Aglais. Aglais is the test network for compute jobs and nodes; see [Submit Your First Compute Job](../compute/submit-a-job.md), [Run A Node (TestNet)](../nodes/run-a-node-testnet.md) and [Run A Validator (TestNet)](../nodes/run-a-validator-testnet.md).
