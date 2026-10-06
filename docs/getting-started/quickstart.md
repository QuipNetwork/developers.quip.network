---
description: >-
  Download the node runner, generate quantum-resistant keys, and start
  mining blocks on the Quip testnet.
icon: bullseye-arrow
---

# Quickstart

The Quip Network protocol is published as open source software on [GitHub](https://github.com/quipnetwork/) and [GitLab](https://gitlab.com/quip.network). You can run a node, generate quantum-resistant keys, and submit optimization jobs to the test network today. This page covers the first two; [Submit Your First Compute Job](../compute/submit-a-job.md) covers the third.

## Run a node

If you wish to run a node, you can download the desktop node runner on Windows, Linux, or Mac OSX which will guide you through setting up your environment:\
\
[https://gitlab.com/quip.network/quip-node-manager/-/releases](https://gitlab.com/quip.network/quip-node-manager/-/releases)&#x20;

For more node running options see the [Nodes section](../nodes/run-a-node-testnet.md), which covers server deployment with docker-compose and building from source.

## Generate quantum-resistant keys

The web wallet at [account.quip.network](https://account.quip.network/) creates Quip Accounts on Ethereum, Base, and the Base Sepolia test network. You sign in to it with an EVM wallet.

You can generate post-quantum keys to prepare for the smart contract layer by using our wallets at [account.quip.network](https://account.quip.network/) or you can use the libraries below.

## Use the libraries directly

The current signature scheme, SHRINCS, is published for JavaScript and TypeScript as `@quip.network/hashsigs-wasm@rc`, for Rust as the `hashsigs-rs` crate's 0.2.1 release candidates (pin one, such as `hashsigs-rs = "=0.2.1-rc9"`, because a plain `cargo add hashsigs-rs` picks the WOTS+-only 0.0.2), and the account client as `@quip.network/ethereum-sdk@beta`; the [Quip SDK](quip-sdk.md) page has the install commands and explains the tags. The earlier Winternitz One-Time Signature (WOTS+) libraries for [rust](https://crates.io/crates/hashsigs-rs) (0.0.x), [c++](https://github.com/quipnetwork/hashsigs-cpp), [typescript](https://www.npmjs.com/package/@quip.network/hashsigs), and [solidity](https://www.npmjs.com/package/@quip.network/hashsigs-solidity) remain published for the previous account generation. If you do not want to use these libraries directly, you can use the interface at [account.quip.network](https://account.quip.network/).

Quip Network libraries and contracts are published for review on [GitLab](https://gitlab.com/quip.network), the canonical host, and most are mirrored to [GitHub](https://github.com/QuipNetwork).

## Where to go next

If you are new to the network, [What is Quip Network?](what-is-quip.md) explains the two layers and how they relate, and [How Quip Network Fits Together](../interlock/how-quip-fits-together.md) shows the whole system in one diagram.

For building, start from the [Quip SDK](quip-sdk.md); [Aglais Test Network](testnet.md) has the test network's connection details. To put a problem in front of the compute network, see [Submit Your First Compute Job](../compute/submit-a-job.md).

{% hint style="info" %}
Want to learn more about QUIPs from scratch? Head to the [Basics](../basics/quip-the-quantum-unit-interlock-pathway.md) section to learn more.
{% endhint %}
