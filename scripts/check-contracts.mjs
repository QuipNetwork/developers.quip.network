#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-or-later
/*
 * Is every address in src/data/contracts.mjs still true? For each row it checks that:
 *
 *   - the address is EIP-55 checksummed,
 *   - the upstream source of truth still names it (the QuipSwap registry, the Ethereum SDK's
 *     address module, or for the two rows outside that module, its DEPLOYMENTS.md), on the
 *     upstream default branch,
 *   - the chain holds code at it,
 *   - a proxy's ERC-1967 slot points at the implementation listed for it, and
 *   - the QuipSwap verifier is active on Omnibus.
 *
 * It reads public RPCs and GitLab, so it gates nothing; run it after an upstream deploy, before
 * changing the data file, or on a schedule.
 *
 *   node scripts/check-contracts.mjs
 */
import { getAddress } from "viem";
import { CONTRACT_DATA } from "../src/data/contracts.mjs";
import { rowsOf } from "../src/lib/contracts.mjs";

const IMPLEMENTATION_SLOT = "0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc";
const VERIFIER_ACTIVE = "0x3409752a"; // verifierActive(address)

const raw = async (repo, path) => {
  const response = await fetch(`${CONTRACT_DATA.origin}/${repo}/-/raw/main/${path}`, { signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`${repo}/${path}: HTTP ${response.status}`);
  return response.text();
};

const upstream = {
  registry: JSON.parse(await raw("quip-swap-solidity", "sdk/src/deployments.json")).deployments,
  module: [await raw("ethereum-sdk", "src/v1/shrincs/addresses.ts"), await raw("ethereum-sdk", "src/v1/addresses.json")].join("\n"),
  log: await raw("ethereum-sdk", "DEPLOYMENTS.md"),
};

async function rpc(chain, method, params) {
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(chain.rpc, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
        signal: AbortSignal.timeout(20_000),
      });
      const body = await response.json();
      if (body.error) throw new Error(body.error.message);
      return body.result;
    } catch (error) {
      if (attempt === 2) throw new Error(`${chain.name} ${method}: ${error.message}`);
    }
  }
}

/** Where upstream names this row, or undefined. */
function namedUpstream(row) {
  if (row.id === "omnibus" || row.id === "wallet-factory") {
    const field = row.id === "omnibus" ? "omnibus" : "walletFactory";
    const entry = upstream.registry.find((deployment) => deployment.chainId === row.chain.id && deployment.deployed);
    if (entry?.[field] === row.address) return "quip-swap-solidity registry";
  }
  if (upstream.module.includes(row.address)) return "ethereum-sdk address module";
  if (upstream.log.includes(row.address)) return "ethereum-sdk DEPLOYMENTS.md";
  return undefined;
}

const rows = rowsOf(CONTRACT_DATA);
const byId = (id, chain) => rows.find((row) => row.id === id && row.chain.id === chain);
const omnibusAt = (chain) => byId("omnibus", chain)?.address;
const problems = [];
const lines = [];

for (const row of rows) {
  const where = `${row.label} on ${row.chain.name}`;
  const notes = [];
  if (getAddress(row.address) !== row.address) problems.push(`${where}: ${row.address} is not EIP-55 checksummed`);
  const named = namedUpstream(row);
  if (named) notes.push(named);
  else problems.push(`${where}: ${row.address} is not named upstream`);

  const code = await rpc(row.chain, "eth_getCode", [row.address, "latest"]);
  if (!code || code === "0x") problems.push(`${where}: no code at ${row.address}`);
  else notes.push(`${(code.length - 2) / 2} bytes`);

  if (row.kind === "proxy") {
    const slot = await rpc(row.chain, "eth_getStorageAt", [row.address, IMPLEMENTATION_SLOT, "latest"]);
    const implementation = rows.find((other) => other.kind === "implementation" && CONTRACT_DATA.contracts.find((c) => c.id === other.id)?.proxy === row.id && other.chain.id === row.chain.id);
    const actual = `0x${slot.slice(-40)}`.toLowerCase();
    if (actual !== implementation?.address.toLowerCase()) problems.push(`${where}: runs ${actual}, the data file lists ${implementation?.address}`);
    else notes.push("slot matches");
  }

  if (row.id === "swap-verifier") {
    const omnibus = omnibusAt(row.chain.id);
    const data = `${VERIFIER_ACTIVE}${row.address.slice(2).toLowerCase().padStart(64, "0")}`;
    const active = await rpc(row.chain, "eth_call", [{ to: omnibus, data }, "latest"]);
    if (BigInt(active) !== 1n) problems.push(`${where}: not active on Omnibus`);
    else notes.push("active on Omnibus");
  }
  lines.push(`${problems.some((p) => p.startsWith(where)) ? "FAIL" : "ok  "}  ${where}  ${row.address}  ${notes.join(", ")}`);
}

console.log(lines.join("\n"));
if (problems.length) {
  console.error(`\ncheck-contracts: ${problems.length} problem(s)\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.log(`\ncheck-contracts: ${rows.length} rows, all confirmed`);
