---
description: >-
  A Quip Account is a smart contract that holds your assets on the chain you
  already use and releases them only against a quantum-resistant signature.
icon: lock
---

# Quip Accounts

A Quip Account is where your assets live under post-quantum protection. This page explains what the account is, how you reach it, how its signatures work, and the one signature behavior every integrator needs to understand before relying on it.

## A lockbox on the chain you already use

A Quip Account is a smart contract deployed on the blockchain you already use. It works like a lockbox: your assets sit inside the contract, and the contract releases them only when it is shown a valid signature from a quantum-resistant key. The signature scheme is hash-based, which means its security rests on the strength of a hash function rather than on the mathematical problems that a quantum computer could one day solve.

Nothing about your assets moves to a new network. You keep using the chain, the tokens, and the tooling you already have. Your existing wallet still has a job: it submits transactions to the network and pays the fees. The quantum-resistant signature is what authorizes the movement of assets.

A factory contract creates each account, and the account's address is derived deterministically from its creation inputs rather than assigned at random. The factory, account implementation, paymaster and verifier addresses for each chain are on [Smart contract addresses](/docs/reference/contracts#mainnet-deployments).

## Where Quip Accounts run today

The web app creates Quip Accounts with the current SHRINCS wallet implementation on these chains:

| Chain | Chain ID | Kind |
| --- | --- | --- |
| Ethereum | 1 | Mainnet |
| Base | 8453 | Mainnet |
| Base Sepolia | 84532 | Test network |

To try Quip Accounts without real funds, use Base Sepolia and hold Base Sepolia ETH in your EVM wallet for fees. Quip Accounts are not deployed on the Aglais test network, and the Aglais faucet funds AGLS on Aglais only.

## Creating and funding an account

In the web app you pick a network, then choose a passphrase of at least 12 characters that passes a strength check. The passphrase is the account's key: there is no reset and no recovery, so save it (the app offers a backup download) before you continue.

Creating the account is one transaction from your connected wallet to the account factory, preceded by a sign-in message that costs nothing. The factory can charge a creation fee in addition to gas. On Ethereum and Base the amount has changed over time; Base Sepolia charges none. Transfers out of an account also carry a small execute fee (0.000004 ETH on Ethereum and Base at the time of writing), normally taken from the account's balance. Depending on the route the app picks, gas for a transfer is paid from the account or by your connected wallet, and the app shows which. The factory's `creationFee()` and each account's `getExecuteFee()` return the current values.

To fund an account, send assets to its address from any wallet; the app's Deposit view shows the address. The account is a contract, so receiving ETH costs more than the 21,000 gas of a transfer between plain addresses. Wallets that estimate gas handle this, but integrations that hard-code a gas limit should estimate it instead. To send assets out, the web app asks your EVM wallet to sign the transfer's authorization hash.

## One account, two doors

Quip Network has two clients for the same account: the web application at [account.quip.network](https://account.quip.network/) and a browser extension, which has not been released yet. They are two doors into one account, not two wallets. The account itself is the contract on chain. Both clients read the same balances and history and produce signatures for the same account, so nothing you create through one client is trapped in the other.

If your application points users at Quip, send them to the web app at [account.quip.network](https://account.quip.network/). It requires no installation and runs in any modern browser with an EVM wallet connected.

## How signing works

Quip Accounts sign with hash-based one-time signatures, packaged in a construction called SHRINCS. A hash-based one-time key can safely sign exactly one message, so SHRINCS commits to a large collection of one-time keys under a single compact public commitment and gives the account two ways to use them:

* **The everyday path.** Cheap to verify and used for normal operations. Each signature consumes one slot from a fixed budget that is set when the key bundle is created. Once a slot has been used, it is gone: signing again requires the next unused slot.
* **The break-glass path.** A more expensive signature reserved for recovery and for rotating to a fresh key bundle. It does not depend on any record of which slots have been used, which is exactly what you want when that record has been lost.

```mermaid
graph TD
    C["One public key commitment<br/>(the account's quantum-resistant identity)"]
    C --> A["Everyday path<br/>cheap signatures,<br/>one slot consumed per signature"]
    C --> B["Break-glass path<br/>expensive recovery signatures,<br/>no slot records needed"]
    A --> V["Account verifies the signature<br/>and executes the operation"]
    B --> V
```

The chain verifies signatures; it does not manage your signing state. Which slots have been consumed is state that belongs to the signer, and the Quip clients track it for you.

## If you build your own signer, track your slots

This is the one discipline that makes Quip Accounts different from a classical wallet integration. A classical key can sign any number of times. A slot in a Quip Account key bundle must sign at most once.

If you integrate at the level of the signing libraries rather than through the Quip clients, you own that state:

* Record which slots have been consumed, and update the record before you broadcast, not after.
* Never sign two different messages with the same slot. The account refuses a slot it has already recorded as used, but a signer can still produce a second signature with it, and two signatures from one slot can let others forge new ones.
* Treat the slot budget as a finite resource and plan for rotation to a fresh key bundle well before the budget runs out.
* If every slot is used, the break-glass path can still install a fresh key bundle: it signs with the stateless key and uses no slot. In `@quip.network/ethereum-sdk` this is `recoverWallet()`.

The specific size of the slot budget is an implementation parameter and is not documented here. With `@quip.network/ethereum-sdk`, the account creator chooses it at key generation through the required `maxSignatures` parameter. Design your integration to read the budget from the account rather than assume it.

## Signature checks by other contracts are not one-time

Third-party contracts, such as exchanges with off-chain order books or permit-style token approvals, can ask a Quip Account whether it authorized a message through the standard contract-signature interface, ERC-1271 (Ethereum Request for Comments 1271).

{% hint style="danger" %}
**ERC-1271 checks are view-only and do not consume a slot.** A signature verified through `isValidSignature` can be checked any number of times until the account's action nonce or key version changes, because the check binds both. Landing almost any signed action, even an empty `execute`, advances the nonce and so invalidates every outstanding ERC-1271 signature, and so does replacing the account's ERC-1271 key. The exception is `markLeavesUsed`, which burns signing slots without advancing the nonce, so outstanding ERC-1271 signatures stay valid. The one-time-use guarantee that applies to every other signature path does **not** apply here. This is a deliberate design choice, not an oversight.
{% endhint %}

The consequence for integrators: if your protocol assumes a signature can only be used once, you must enforce that yourself. Common approaches are tracking nonces in your own contract, binding signatures to an expiry, or treating the account's verification key as something to be replaced once its signature has served its purpose. Do not assume replay protection on the ERC-1271 surface, because the account does not provide it there.

## Upgrades are yours to accept

Account logic will improve over time, and the upgrade model is designed around user consent:

* **Opt-in only.** You are prompted when a new account version is available, and nothing changes until you explicitly approve the upgrade. Quip never upgrades your account for you.
* **Your address is preserved.** An upgrade replaces the account's executable logic while the address, balance, and state stay where they are. Funds do not move, and integrations that reference your address keep working.

## Standards lineage

Quip Accounts are built on public, citable standards rather than proprietary cryptography.

| Standard | What it is | Role in Quip Accounts |
| --- | --- | --- |
| [RFC 8391](https://datatracker.ietf.org/doc/html/rfc8391) | XMSS: eXtended Merkle Signature Scheme (RFC is Request for Comments) | Baseline for the stateful Merkle-tree component behind the everyday signing path |
| [FIPS 202](https://csrc.nist.gov/pubs/fips/202/final) | SHA-3 Standard (FIPS is Federal Information Processing Standards) | Defines the Keccak hash family used throughout the signature scheme |
| [FIPS 205](https://csrc.nist.gov/pubs/fips/205/final) | Stateless Hash-Based Digital Signature Standard | Conventions and cross-checks for the break-glass recovery path |
| [ERC-1271](https://eips.ethereum.org/EIPS/eip-1271) | Standard Signature Validation Method for Contracts | The contract-signature interface described in the warning above |
| [ERC-4337](https://eips.ethereum.org/EIPS/eip-4337) | Account Abstraction Using Alt Mempool | The smart-account execution model the account contracts follow |
| [ERC-7913](https://eips.ethereum.org/EIPS/eip-7913) | Signature Verifiers | The interface exposed by the on-chain signature verifier contracts |

A Quip Account is one of four pieces that make up the network. [How Quip Network Fits Together](how-quip-fits-together.md) shows how it connects to [QuipSwap](quipswap.md) and the compute network.
