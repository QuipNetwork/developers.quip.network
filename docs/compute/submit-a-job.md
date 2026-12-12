---
description: >-
  Install the XQuad Python tools, express your problem as an Ising model, and
  post it to the Quip job mempool for miners to solve.
icon: paper-plane
---

# Submit your first compute job

Anyone can post an optimization problem to Quip Network with a reward attached, and miners compete to return the best answer.

This page walks you through installing the tools, describing a problem, and following your job from submission to result.

## Install the tools

Install the `xquad` package from the Python Package Index (PyPI). It requires Python 3.13 or newer and installs the compatible versions of the lower-level packages it uses.

* **`xquad`** is the umbrella package for the [XQuad toolchain](/docs/xquad-toolchain): it provides the modeling and program interface and installs compatible versions of the lower-level packages, including `xqsa`.
* **`xqsa`** contains the solver adapters. Its `quip` extra is included by the `xquad[quip]` install below. Every solver exposes the same `solve()` call, whether it runs on your own machine or on the Quip Network, so you can develop locally and switch to the network by changing one line.

```sh
pip install "xquad[quip]"
```

The base install of `xqsa` includes a local simulated annealing solver that runs on your central processing unit (CPU), so you can test a model without touching the network or spending anything. The `[quip]` extra adds the two pieces that the network backend, `SolverQuip`, needs: a chain client and a signing extension that produces the hybrid (classical plus post-quantum) signatures Quip transactions require. Every other solver in `xqsa` installs and runs without the extra.

> **Note**
> Pin the package versions you deploy with and read the release notes when you upgrade: chain metadata and economic parameters are updated as the network evolves.

### Platform support

Two of the packages contain compiled Rust code: `xqffi`, which every install needs, and `quip-signer`, which the `[quip]` extra adds. Both publish prebuilt wheels for Linux only. On any other platform, `pip` builds them from the source distribution (sdist), which needs a local [Rust toolchain](https://rustup.rs).

| Platform | How the install works |
| --- | --- |
| Linux on x86_64 or aarch64 | `pip` installs the prebuilt wheels. No compiler is necessary. |
| macOS | `pip` builds `xqffi` and `quip-signer` from the sdist. Install Rust first. |
| Windows | Use WSL2. Native Windows is not supported. |

On Windows, install the [Windows Subsystem for Linux 2 (WSL2)](https://learn.microsoft.com/windows/wsl/install) and run the tools inside the Linux distribution. WSL2 uses the same prebuilt Linux wheels, so the install needs no compiler. Make sure that the distribution has Python 3.13 or newer.

Native Windows has no wheels, and the XQuad test suite does not run there. If you cannot use WSL2, you can build from the sdist as a fallback. Install Rust and the Microsoft C++ Build Tools, then run the same `pip install` command. Treat the result as untested.

## Describe your problem as an Ising model

The network's miners solve one kind of problem: an Ising model. The format is simpler than the name suggests.

An Ising model is a graph. Every node carries a variable called a spin, which takes exactly one of two values, minus one or plus one. Every node can have a bias, a number that pulls its spin toward one value or the other. Every edge has a coupling, a number that rewards the two connected spins for agreeing or for disagreeing. An answer assigns a value to every spin, and each answer has an energy:

```
energy = sum over nodes of (bias × spin) + sum over edges of (coupling × spin × spin)
```

The best answer is the one with the lowest energy. That is the entire contract: you describe what you want by choosing biases and couplings so that good outcomes have low energy, and miners search for low-energy assignments.

One convention matters for integrators: all coefficients and energies travel as whole numbers carrying thousandths (a value of 1.5 is transmitted as 1500). This fixed-point rule means every machine on the network computes the identical energy for the same answer, with no floating-point disagreement. A coefficient larger in magnitude than 2,147,483.647 does not fit and is rejected before submission; if you hit that limit, scale your model, as [Allowed values are advisory for your job](/docs/compute/ising-topologies#allowed-values-are-advisory-for-your-job) explains. A coefficient finer than a thousandth is rounded to the nearest thousandth instead, with a warning, and the largest rounding error is reported in the result's `metadata["quantization_error"]`; a model whose coefficients all round to zero is rejected. For a binary model, the limit and the rounding both apply after the tools convert it to the spin basis, where each coupling becomes a quarter of its binary value and each bias becomes half its binary value plus a quarter of every coupling on that variable. Binary couplings that are multiples of 0.004 and binary biases that are multiples of 0.002 always convert without rounding.

In code, you build a model and hand it to a solver. This example uses the local CPU solver, which needs no network connection:

```python
from xqffi.vm import XqmxModel
from xqsa import SolverCPU

model = XqmxModel.binary(4)
model.set_linear(0, -1)        # bias on variable 0
model.set_quad(0, 1, 2)        # coupling between variables 0 and 1

result = SolverCPU().solve(model)
print(result.sample.values, result.energy)
```

The tools accept binary models (variables of 0 or 1) as well as spin models, and convert binary models to the spin basis for you. If your problem has constraints, tune the penalty weights locally with `SolverCPU` before you pay for a network job; the XQuad book's [Choosing a penalty weight](/docs/xquad/modelling/constraints.html#choosing-a-penalty-weight) explains how.

To submit the same model to the network, swap in the `SolverQuip` backend. It connects to a Quip node, posts your model to the job mempool, waits for a miner to solve it, and returns the best answer, all through the same single `solve()` call:

```python
from xqsa.quip import SolverQuip

solver = SolverQuip.for_network("aglais", keystore="~/.quip/keystore.json")
result = solver.solve(model)
print(result.sample.values, result.energy)
```

This example prints a warning that some coefficients fall outside the topology's allowed values. The job is still submitted and solved as given; [Allowed values are advisory for your job](/docs/compute/ising-topologies#allowed-values-are-advisory-for-your-job) explains why.

`for_network("aglais")` connects to the public test network using its published node and faucet addresses. Your account lives in the keystore, `~/.quip/keystore.json`, which is also the default when you leave out `keystore=`. It is created on first use with no password, so keep it private, and it starts empty; [the faucet step](#fund-your-account-from-the-faucet) covers that.

To reach a node of your own, construct `SolverQuip(url=..., keystore=...)` with its WebSocket remote procedure call (RPC) address, or set `QUIP_RPC_URL`. Test network endpoints can move between releases; [aglais.quip.network](https://aglais.quip.network) publishes the current ones, and [Aglais Test Network](/docs/getting-started/testnet) lists them with the faucet and explorers.

## What a job costs

A job on `aglais` costs the chain's minimum reward, 1 AGLS, plus a transaction fee that is a small fraction of that. The minimum reward is a runtime constant that gates submissions, not a price for the work: the chain [meters none of the solver's compute](https://gitlab.com/quip.network/quip-validator/-/blob/161667b2ed7e375390ada523a459258f0f576f78/runtime/src/configs/mod.rs#L650).

* **The fee** grows with the size of your model. On the `aglais` test network it is burned, which is the test network's behavior, not the $QUIP fee model described on the [Token](/docs/network/token) page.
* **The reward** is nearly all of the cost. It is reserved from your account when the job is posted and paid to the winning miners. Pass `reward=` (in planck; 1 AGLS is 1,000,000,000,000 planck) to offer more than the minimum. `SolverQuip` refuses a lower value with `QuipOrderOptionError` before it signs anything, so nothing is sent and no fee is charged.

AGLS is free from the faucet. The exact amounts can change with runtime upgrades, so ask the chain:

```python
print(solver.create_order(model).quote())
```

It builds the same transaction `solve()` would send, asks the chain for the fee, checks your balance, and submits nothing. `solve()` prints the same quote before it submits.

`SolverQuip` lives in `xqsa.quip`, also reachable as `xquad.sa.quip`.

## Job orders: draft, price, submit, pick up later

`solve()` is the one-call path. When you want to set the terms of a job before anything is spent, or come back to it from another session, work with a job order instead. An order is a draft until you submit it: every option is checked against the chain's limits first, and nothing is signed until `submit()`.

```python
from xqsa.quip import SolverQuip, ResolutionTopNEqual

solver = SolverQuip.for_network("aglais")

# Draft the order. Options override the solver's defaults for this job only.
order = solver.create_order(
    model,
    reward=2_000_000_000_000,            # 2 AGLS, in planck
    deadline_blocks=200,                 # hard deadline for the competition
    resolution=ResolutionTopNEqual(3),   # top three answers split the reward
    min_solutions=4,                     # each answer must carry at least 4 vectors
)

print(order.quote())     # reward plus fee, from the chain; nothing is sent
order.submit()           # signs and posts the job; the reward is reserved
order.wait()             # polls until the order is final
best = order.best()
print([best.sample.get_linear(i) for i in range(model.size)], best.energy)
print(order.receipt())   # the chain's record: fee, winner, payout
```

Options you can set on an order (all optional):

* `reward`: planck reserved at proposal, at least the chain's minimum reward.
* `deadline_blocks` and `block_wait`: the hard deadline and the competition window that opens after the first valid answer.
* `access`: who may answer. `"Open"` (the default), or `AccessAllow(accounts=[...], types=[...])` to restrict the job to named solvers or solver types.
* `resolution`: the payout rule. `"SingleBest"` (the default), `ResolutionTopNEqual(n)` or `ResolutionTopNWeighted(n)` (runtime 119 or newer).
* `max_energy`, `min_solutions` and `min_diversity`: the quality floors described below, unset unless you pass them. Answers above the energy ceiling are dropped by the chain; each answer must store at least `min_solutions` vectors, and `min_diversity`, a share of the spins from 0 to 0.5, sets how much those vectors must differ on average.
* `topology` and `mapping`: a registered topology hash or `"native"`, and an explicit variable-to-node placement.

A submitted order can be picked up again from its id alone, from any session, because the receipt reads everything from the chain:

```python
ids = solver.list_orders()             # this account's orders, newest first
receipt = solver.get_receipt(ids[0])
print(receipt.status())
```

Coefficients that fall off the chain's thousandths grid are rounded, and the rounding error is reported, rather than refused. The [first-job tutorial](/docs/xquad/solving/quip-first-job.html) walks through a full run with its output.

## Fund your account from the faucet

A new account holds no AGLS, and you do not need to fund it by hand. By default, `solve()` quotes the job, draws one faucet drip of 10 AGLS if your balance is short, and submits. Pass `autoconfirm=False` or `autofund=False` to be asked on the terminal first; a job you decline draws no drip and puts nothing on chain. The [solver reference](/docs/xquad/solving/quip-network.html) covers the gates in full.

To fund an account yourself, send a POST request to the faucet:

```sh
curl -X POST https://faucet.aglais.quip.network/request \
  -H 'Content-Type: application/json' \
  -d '{"dest": "<your address>"}'
```

Your address is the `account_id_hex` field of your keystore file. Each request sends one drip. Amounts in the response are in planck (1 AGLS is 1,000,000,000,000 planck). A `429` with `retry_after_seconds` means the address was funded seconds ago, so wait that long and retry; a `429` without it means a request for the address is still in flight. A `403` means the address already holds more than one drip; it can draw again once spending takes it back below that.

## What makes a set of answers acceptable

Miners do not submit one answer; they submit a set of candidate answers. When you post a job you can set three quality floors, each optional and unset by default; pass them as `min_solutions=`, `max_energy=` and `min_diversity=`:

* **A minimum number of valid answers.** The job does not settle for a single lucky sample.
* **An energy threshold.** Answers above the threshold do not count as good.
* **A diversity floor.** The answers in the set must genuinely differ from one another.

Diversity is measured pairwise across the answers the chain keeps, using a distance that accounts for the mirror symmetry of Ising models (an answer and its copy with every spin flipped count as zero distance apart; for a model without biases the two also have the same energy). Identical answers are also zero distance apart, so a set made of copies of one answer scores zero, and a set below a job's diversity floor is rejected.

## Placed or native

The solver can submit your problem in one of two modes.

By default, the solver places your model's variables onto the nodes of the chain's default registered topology, one variable to one node, so that every coupling lands on an edge the hardware has. This is subgraph placement. The search for a placement can give up on dense models, such as the one-hot cliques in a travelling-salesman encoding. When it finds no placement, it raises `PlacementError` before anything is submitted or spent, so you lose nothing by trying.

In native mode, the solver submits your problem over its own coupling graph and skips placement, so any shape is accepted up to the job mempool's limits of 5,000 nodes and 50,000 edges. Turn it on with `topology="native"` on `for_network()` or on a single `solve()` call. The cost is who can answer: a miner that cannot embed an arbitrary graph, such as one backed by a quantum processing unit (QPU), cannot solve a native job. The simulated annealing miners on the test network can.

[Ising Topologies](/docs/compute/ising-topologies) explains what a topology is, why the shapes are what they are, and why the chain does not filter jobs by topology.

## What happens to your job

From your `solve()` call to the answer coming back:

1. **You post the job with a bid.** The solver encodes your model, places it onto the target topology unless native mode is on, checks that your account can cover the reward plus the transaction fee, and submits the job to the Quip job mempool. Your reward is reserved on-chain, held in escrow until the job resolves.
2. **A miner picks it up.** The open order is visible to miners on the network's optimization subnet, which spans CPU, graphics processing unit (GPU), and quantum annealing hardware. By default any registered solver may compete; you can instead restrict a job to named miners or to particular hardware types.
3. **The chain verifies answers.** Every submitted answer is checked on-chain against your problem: spins must be minus one or plus one, the energy is recomputed from your coefficients, diversity is computed across the set, and your quality floors are enforced. Miners cannot grade their own homework.
4. **Competition runs on a clock.** Each job carries a hard deadline, measured in blocks. When the first valid solution arrives, a shorter competition window opens so that other miners have a fair chance to beat it. The competition ends at whichever comes first, the hard deadline or the end of that window. The chain then marks the order `Expired` in the block that reaches that point, or a few blocks later when many orders expire at once, and from then on the reward can be claimed, or reclaimed if nobody answered.
5. **The reward is split.** You choose the split when posting: the single best answer takes the whole reward, or the top answers share it by rank, or the top answers share it equally. In the ranked split the chain orders the answers by energy and pays by position, so the energy values themselves do not set the shares.
6. **The result comes back to you.** Your `solve()` call polls (by default for up to 600 seconds; set `timeout=` on the solver to change it) until the order is final and returns the winning answer as `result.sample` with its energy in `result.energy`. The result is also readable on-chain by order identifier: a client that timed out follows the order with `solver.get_receipt(order_id)`. A receipt does not decode the answer onto your model yet; to do that from another session, the deprecated `solver.query(order_id, model)` still works until v0.8.0 removes it. Pass the same model you submitted, and the same `mapping` and `topology` if you set them, because the answer is decoded against them.

If the order closes with no submissions, `solve()` tries to reclaim the reserved reward and raises `QuipJobFailedError`; if it does not close in time, it raises `QuipTimeoutError`. Both carry the `order_id`. The reclaim is best-effort: if it fails, the error says so, and `solver.get_receipt(order_id).reclaim()` frees the reward later. A `QuipTimeoutError` raised while waiting carries the order's receipt as `.receipt`. An order sent with `submit()` is never reclaimed on its own; only `solve()` reclaims an unanswered order by itself. The fee is not refunded. The [Failure Taxonomy](/docs/xquad/solving/quip-network.html#failure-taxonomy) lists every error the solver raises.

## Using results in a smart contract

A contract on the Aglais EVM cannot read a compute job's result directly today: the EVM has no precompile or callback that exposes the job mempool to contracts. Read the result off chain, for example with `solve()` or a job order's `best()`, then pass it to your contract in a transaction. Nothing on the Aglais EVM lets the contract confirm that what it receives is the job's result, so unless you add your own check, the contract has to trust whoever submits that transaction.

> **Note**
> Interested in the other side of this marketplace, earning rewards by solving jobs? See the [Nodes section](/docs/nodes/run-a-node-testnet) for running a miner.
