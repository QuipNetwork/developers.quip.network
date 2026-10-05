---
description: >-
  The two SDKs Quip Network publishes, which one to reach for, and the
  packages and tags to install.
icon: cube
---

# Quip SDK

Quip Network publishes two SDKs:

1. An SDK for quantum smart contracts and hybrid solvers, that helps you construct solutions for optimization and satisfiability problems, artificial intelligence tasks, or even Bitcoin mining.

This SDK is meant to help you work with quantum computers of all kinds: adiabatic quantum computers like annealers, or gate-based quantum computers that support certain operations which make it easier to reason about generalized quantum computation.

2. An SDK for existing smart contracts that lets you upgrade your contracts one ABI at a time. Import the file with your package manager and reference the SDK anytime you need to unwrap a post-quantum commitment into its associated classical public key.

The wallet SDK is compatible with WalletConnect and other major cryptocurrency wallet clients. Its most versatile use case is a smart account much like a Coinbase smart account or a Safe wallet, which wraps any contract with a post-quantum signature read and aborts the subsequent contract call if the read fails.

However, sometimes contracts may require token allowances, specialized permissions, or access to collateral held in the contract. For these use cases, it is necessary for the contract to implement the Quip SDK's post-quantum ABI extension directly.

## Install

The packages below are published in the public registries. Pre-release npm packages use the named distribution tags so the install command continues to select the current build in that release channel.

### JavaScript and TypeScript (npm)

{% hint style="danger" %}
Install with the tags shown below. A plain `npm install` resolves the `latest` tag, which for these packages points at builds from 2025 that predate the current signature scheme.
{% endhint %}

| Package | Install | What it is |
| --- | --- | --- |
| `@quip.network/ethereum-sdk` | `npm install @quip.network/ethereum-sdk@beta` | The account client for EVM chains. Use the `beta` tag for the current generation; `latest` still points to the earlier generation. The beta has no root export: import from a subpath such as `@quip.network/ethereum-sdk/v1/shrincs`. |
| `@quip.network/quip-swap-sdk` | `npm install @quip.network/quip-swap-sdk@beta viem` | The QuipSwap client: terms and asset builders, schedule validation, a typed `Omnibus` client and event decoders. Prerelease; use the `beta` tag, as `latest` points to an older beta. See [Integrating](../quipswap/integrating.md). |
| `@quip.network/hashsigs-wasm` | `npm install @quip.network/hashsigs-wasm@rc` | The current hash-based signature signer and verifier (SHRINCS), compiled from the audited Rust implementation to WebAssembly. Works in Node.js. In `0.2.1-rc9`, browser bundlers resolve the package's `browser` export condition, which does not export `loadHashSigs`, so the documented import fails in a browser build; use it from Node.js for now. Use the `rc` tag; `latest` points to an earlier release candidate. |

### Python (PyPI)

| Package | Install | What it is |
| --- | --- | --- |
| `xquad[quip]` | `pip install "xquad[quip]"` | The XQuad toolchain: model building, solver adapters, and the backend that submits jobs to Quip Network. See [Submit Your First Compute Job](../compute/submit-a-job.md). |

### Packages that do not exist yet

There is no public `@quip.network/quip-swap` or `@quip.network/sdk` package, and no client package for Quantum Randomness (QVRF) yet. For swaps, use `@quip.network/quip-swap-sdk` from the table above.

### Previous-generation libraries

The Winternitz One-Time Signature (WOTS+) libraries remain published for the earlier account generation: [`@quip.network/hashsigs`](https://www.npmjs.com/package/@quip.network/hashsigs) (TypeScript), [`@quip.network/hashsigs-solidity`](https://www.npmjs.com/package/@quip.network/hashsigs-solidity) (Solidity), [hashsigs-cpp](https://github.com/quipnetwork/hashsigs-cpp) (C++), and the [hashsigs-rs](https://crates.io/crates/hashsigs-rs) crate (Rust). A WOTS+ key must sign only one message. New integrations should use the packages in the tables above.

Working with an AI assistant? Every page here has a markdown mirror and the site runs an MCP server: see [Use These Docs with AI](use-with-ai.md).
