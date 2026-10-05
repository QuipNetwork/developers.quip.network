---
description: >-
  Run a Quip testnet node using the node manager application.
icon: person-running
---

# Run A Node (TestNet)

You can run a quip testnet node using the node manager application:&#x20;

[https://gitlab.com/quip.network/quip-node-manager/-/releases](https://gitlab.com/quip.network/quip-node-manager/-/releases)

Release candidates have an `-rc` suffix such as `-rc4` and can appear above the newest stable release. For a stable build, pick the newest release without one.

The primary user interface is a graphical user interface which will walk you through and test your environment to ensure you can connect to the network. This tool also has a terminal UI (`quip-node-manager --cli`) that starts and stops the node, runs the environment checks, streams logs, edits the configuration including TLS, shows a health summary, and checks for updates and applies new node images and binaries (a new node manager release is only reported; install it from the releases page). The embedded dashboard is only in the graphical app.

## Running on a Server

If you're a little more tech savvy, can verify your own connectivity, and want to run this on a server, you can trivially deploy on servers using a docker-compose deployment repository:

[https://gitlab.com/quip.network/nodes.quip.network](https://gitlab.com/quip.network/nodes.quip.network)

In general, you will need to open port 20049 (the node's dashboard and RPC) and port 30333 over TCP (peer connections; the compose file also publishes it over UDP), plus ports 80 and 443 if you want automatic HTTPS, and configure the node through the config file. It is also highly recommended to install the cron job so the node automatically updates as updates come out.

## Developers

Developers can download, compile, and run the node from [quip-validator](https://gitlab.com/quip.network/quip-validator) and the mining coordinator from [quip-solver](https://gitlab.com/quip.network/quip-solver) (formerly quip-miner).

We do not recommend doing this UNLESS you are experimenting&#x20;

For what your hardware will actually be solving once the node is running, see [Miners](miners.md). To generate quantum-resistant keys as well, see the [Quickstart](../getting-started/quickstart.md).

## Run a Validator

Validators produce and finalize the testnet's blocks. To become one, you bond AGLS, register your node's session keys and get approved by the Quip Foundation. See [Run A Validator (TestNet)](run-a-validator-testnet.md).
