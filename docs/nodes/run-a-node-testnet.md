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

## Stopping and removing a node

If your node is an active validator, leave the active set before you stop it, as [Take your node down for maintenance](run-a-validator-testnet.md#take-your-node-down-for-maintenance) describes: [Run A Validator (TestNet)](run-a-validator-testnet.md) counts 10 minutes or more without producing blocks as an outage.

To stop a docker-compose node, run `down` from the deployment repository with the profile you started it with:

```sh
docker compose --profile cpu down    # or cuda; add --profile faucet if you started the faucet too
```

Removing the containers does not delete your data. The chain database (`data/aglais-120-chain-db/`, which also holds a validator's network key and session keys), the node configuration (`data/config.toml`), the miner keystore (`data/keystore.json`), and the logs (`data/logs/`) are in `data/`, the dashboard's index is in `dashboard-data-120/`, and TLS certificates are in the `quip-caddy-data` volume (Caddy's saved configuration is in `quip-caddy-config`). Delete them only when you no longer need the node: the keystore holds your miner's key, and the chain database holds a validator's keys.

The node manager keeps its settings, configuration, secrets, and the compose files it stages in `~/quip-data/`, or in the storage directory you chose at first boot or later in its settings. It records that directory in `quip-node-manager/bootstrap.json` under your system's configuration directory (`~/Library/Application Support/` on macOS; `$XDG_CONFIG_HOME`, or `~/.config/` when that is unset, on Linux). It runs the compose stack from the storage directory, so the node's chain database (`data/aglais-120-chain-db/`) and the dashboard's data (`dashboard-data-120/`) live there too. TLS certificates are in the `quip_caddy-data` volume, and Caddy's saved configuration is in `quip_caddy-config`.

**Directories from earlier chains.** Aglais was relaunched from a new genesis in October 2026 and again in November 2026. After an upgrade, a node keeps the earlier chains' directories: `data/aglais-chain-db/` and `dashboard-data/` from before October (docker compose, or a node manager release before v0.3.1), and `data/aglais-119-chain-db/` and `dashboard-data-119/` from the October chain (docker compose, or a node manager release before v0.4.0). Nothing reads them, so you can delete them once the new node has synced.

## Developers

Developers can download, compile, and run the node from [quip-validator](https://gitlab.com/quip.network/quip-validator) and the mining coordinator from [quip-solver](https://gitlab.com/quip.network/quip-solver) (formerly quip-miner).

We do not recommend doing this UNLESS you are experimenting&#x20;

For what your hardware will actually be solving once the node is running, see [Miners](miners.md). To generate quantum-resistant keys as well, see the [Quickstart](../getting-started/quickstart.md).

## Run a Validator

Validators produce and finalize the testnet's blocks. To become one, you bond AGLS, register your node's session keys and get approved by the Quip Foundation. See [Run A Validator (TestNet)](run-a-validator-testnet.md).
