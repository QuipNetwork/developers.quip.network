/*
 * Every published Quip contract deployment, typed once. The contracts reference page, the
 * QuipSwap "Contracts and fees" table, their Markdown twins and the search index all read
 * this file, so an address is written here and nowhere else.
 *
 * Plain JavaScript on purpose: scripts/sync-docs.mjs and scripts/sync-reference.mjs import it
 * under Node, and the site imports it from TypeScript. It is parsed at load by
 * src/lib/contracts.mjs, so a malformed row fails the build rather than reaching a page.
 *
 * Sources, both public, and the upstream commit each row was taken from:
 *
 *   QuipSwap      quip-swap-solidity sdk/src/deployments.json (generated from
 *                 script/DeployConstants.sol), commit 9345eccb.
 *   Quip Accounts ethereum-sdk src/v1/shrincs/addresses.ts and src/v1/addresses.json, commit
 *                 9e166a78. Two addresses are not in that module: the WalletFactory
 *                 implementation and the V4 verifier QuipSwap's keyed route uses. Both come from
 *                 the same commit's DEPLOYMENTS.md, and both were read back on chain.
 *
 * `node scripts/check-contracts.mjs` re-reads both sources and every chain, and fails on any
 * drift. Publish only what an integrator needs: contract, chain, address, role, status.
 * Operator keys, rotations, fees and funding stay in the upstream log.
 *
 * QVRF addresses stay off the site; see the note in src/data/testnet.ts.
 */
import { parseContractData } from "../lib/contracts.mjs";

const QUIPSWAP_CHAINS = [8453, 84532, 11155420];
const ACCOUNT_CHAINS = [1, 8453, 84532, 11155420];

const ORIGIN = "https://gitlab.com/quip.network";

const OAK_REPORT =
  "https://github.com/oak-security/audit-reports/blob/main/Quip/2026-09-24%20Audit%20Report%20-%20Quip%20v1.0.pdf";

export const CONTRACT_DATA = parseContractData({
  upstream: [
    {
      label: "QuipSwap deployment registry",
      repo: "quip-swap-solidity",
      path: "sdk/src/deployments.json",
      commit: "9345eccb673d332eb681073ae3aae94dcaa3acfc",
    },
    {
      label: "Ethereum SDK address module",
      repo: "ethereum-sdk",
      path: "src/v1/shrincs/addresses.ts",
      commit: "9e166a78ce677f861abaccc6fc8c3c16a7702dd8",
    },
    {
      label: "Ethereum SDK deployment log",
      repo: "ethereum-sdk",
      path: "DEPLOYMENTS.md",
      commit: "9e166a78ce677f861abaccc6fc8c3c16a7702dd8",
    },
  ],
  origin: ORIGIN,
  chains: [
    { id: 8453, name: "Base", network: "mainnet", explorerName: "Basescan", explorer: "https://basescan.org", rpc: "https://mainnet.base.org" },
    { id: 1, name: "Ethereum", network: "mainnet", explorerName: "Etherscan", explorer: "https://etherscan.io", rpc: "https://ethereum-rpc.publicnode.com" },
    { id: 84532, name: "Base Sepolia", network: "testnet", explorerName: "Basescan", explorer: "https://sepolia.basescan.org", rpc: "https://sepolia.base.org" },
    {
      id: 11155420,
      name: "OP Sepolia",
      network: "testnet",
      explorerName: "Etherscan",
      explorer: "https://sepolia-optimism.etherscan.io",
      rpc: "https://sepolia.optimism.io",
    },
  ],
  /*
   * Only where the Security page already says the Oak Security report covers the contract:
   * Omnibus, the Quip account, and the SHRINCS and SPHINCS+C verifiers. Every deployment here
   * was built after the commit the report reviewed.
   */
  audits: {
    swap: { name: "Oak Security v1.0", report: OAK_REPORT, repo: "quip-swap-solidity", commit: "b6af8ff2cb" },
    account: { name: "Oak Security v1.0", report: OAK_REPORT, repo: "ethereum-sdk", commit: "800fa8d8d1" },
    verifier: { name: "Oak Security v1.0", report: OAK_REPORT, repo: "hashsigs-solidity", commit: "90df8e9ba7" },
  },
  contracts: [
    {
      id: "omnibus",
      callable: true,
      product: "QuipSwap",
      name: "Omnibus",
      kind: "contract",
      role: "Escrow and settlement for every swap",
      address: "0xA7955981D5759a799267063110Be0F7AeCc26F8A",
      chains: QUIPSWAP_CHAINS,
      version: "QUIP:Omnibus:v1.0.0-beta.3",
      status: "Live",
      repo: "quip-swap-solidity",
      path: "src/Omnibus.sol",
      abi: { name: "omnibusAbi", module: "@quip.network/quip-swap-sdk" },
      audit: "swap",
    },
    {
      id: "swap-verifier",
      callable: false,
      product: "QuipSwap",
      name: "SHRINCS256sKeccak verifier",
      kind: "contract",
      role: "Checks keyed-route commit signatures for Omnibus",
      address: "0xF2f9E6D692da41b089c3c261c41509669eEc5567",
      chains: QUIPSWAP_CHAINS,
      version: "V4.0",
      status: "Active on Omnibus",
      repo: "hashsigs-solidity",
      path: "contracts/SHRINCS256sKeccak.sol",
      audit: "verifier",
    },
    {
      id: "wallet-factory",
      callable: true,
      product: "Quip Accounts",
      name: "WalletFactory",
      kind: "proxy",
      role: "Creates Quip accounts and records which wallets it deployed",
      address: "0xA2B2F71456a799FCf4EF7A3111c4B96b3e928cc8",
      chains: ACCOUNT_CHAINS,
      version: "V1.0.1",
      status: "Live",
      repo: "ethereum-sdk",
      path: "contracts/WalletFactory.sol",
      abi: { name: "walletFactoryAbi", module: "@quip.network/ethereum-sdk/v1/abi" },
    },
    {
      id: "wallet-factory-impl",
      callable: false,
      product: "Quip Accounts",
      name: "WalletFactory",
      kind: "implementation",
      role: "Code behind the WalletFactory proxy",
      address: "0x77622e199DfF602f937fC5E5eB6479aE4b18161F",
      chains: ACCOUNT_CHAINS,
      proxy: "wallet-factory",
      version: "V1.0.1-beta.1",
      status: "Current",
      repo: "ethereum-sdk",
      path: "contracts/WalletFactory.sol",
      abi: { name: "walletFactoryAbi", module: "@quip.network/ethereum-sdk/v1/abi" },
    },
    {
      id: "wallet-impl",
      callable: false,
      product: "Quip Accounts",
      name: "ShrincsWallet",
      kind: "implementation",
      role: "Code new accounts run. Each account is its own proxy",
      address: "0xF1d46c0D63d4b9E818000A08B8814256Ff6A7683",
      chains: ACCOUNT_CHAINS,
      version: "V1.0.1-beta.4",
      status: "Current, for new accounts",
      repo: "ethereum-sdk",
      path: "contracts/shrincs/ShrincsWallet.sol",
      abi: { name: "shrincsWalletAbi", module: "@quip.network/ethereum-sdk/v1/shrincs" },
      audit: "account",
    },
    {
      id: "paymaster",
      callable: true,
      product: "Quip Accounts",
      name: "ShrincsPaymaster",
      kind: "proxy",
      role: "Sponsors gas for Quip account operations",
      address: "0x430c8c89492E3541e141148Dd7a7D6dD432e5890",
      chains: ACCOUNT_CHAINS,
      version: "V1.0.1",
      status: "Live",
      repo: "ethereum-sdk",
      path: "contracts/ShrincsPaymaster.sol",
      abi: { name: "shrincsPaymasterAbi", module: "@quip.network/ethereum-sdk/v1/shrincs" },
    },
    {
      id: "paymaster-impl",
      callable: false,
      product: "Quip Accounts",
      name: "ShrincsPaymaster",
      kind: "implementation",
      role: "Code behind the ShrincsPaymaster proxy",
      address: "0x770032699296b77c1D5f6599aC5883D56864AA09",
      chains: ACCOUNT_CHAINS,
      proxy: "paymaster",
      version: "V1.0.1-beta.4",
      status: "Current",
      repo: "ethereum-sdk",
      path: "contracts/ShrincsPaymaster.sol",
      abi: { name: "shrincsPaymasterAbi", module: "@quip.network/ethereum-sdk/v1/shrincs" },
    },
    {
      id: "account-verifier",
      callable: false,
      product: "Quip Accounts",
      name: "SHRINCS256sKeccak verifier",
      kind: "contract",
      role: "Verifies account signatures for the current implementations",
      address: "0x650fE657d289F354352243100ae5d5c3cAe214B7",
      chains: ACCOUNT_CHAINS,
      version: "V5.0",
      status: "Current",
      repo: "hashsigs-solidity",
      path: "contracts/SHRINCS256sKeccak.sol",
      audit: "verifier",
    },
    {
      id: "account-verifier-stateless",
      callable: false,
      product: "Quip Accounts",
      name: "SPHINCSPlusC256sKeccak verifier",
      kind: "contract",
      role: "Checks the stateless half of a signature for the V5.0 verifier",
      address: "0xD0bADF4aF24f2CaF2AAf82a31c7296002CcD62e4",
      chains: ACCOUNT_CHAINS,
      version: "V4.0",
      status: "Current",
      repo: "hashsigs-solidity",
      path: "contracts/SPHINCSPlusC256sKeccak.sol",
      audit: "verifier",
    },
  ],
});
