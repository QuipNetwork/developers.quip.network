---
description: >-
  XQuad expresses a quadratic optimization problem once and runs it unchanged on
  quantum annealers, GPUs, CPUs, and the Quip Network.
icon: toolbox
---

# Toolchain

XQuad is the toolchain for building on the Quip Virtual Machine (QVM). It compiles quadratic optimization problems into bytecode for a single virtual machine, the XQVM, and runs that bytecode on whichever backend you point it at. A problem written once runs unchanged on a D-Wave quantum processor, a GPU annealer, a local CPU sampler, or the Quip Network. It plays the role LLVM plays for compilers: one intermediate representation, many targets.

{% hint style="info" %}
**Versioning.** Pin the XQuad version in your project and read the release notes when you upgrade.
{% endhint %}

## What it models

Combinatorial problems that reduce to quadratic binary models: QUBO, Ising, and discrete formulations. Traveling salesman, graph coloring, knapsack, set cover, maximum independent set, and portfolio optimization all fall in range. You write the model in a constraint-programming DSL or in `.xqasm` assembly, compile it to a `.xqb` binary, and hand the result to a solver.

## Components

A Rust core does the execution. Python packages wrap it and add the modeling and solver layers.

| Package | Language | Role |
| --- | --- | --- |
| `xqvm` | Rust | The VM interpreter, opcode table, and bytecode codec. Builds `no_std + alloc`, so it also runs inside WASM runtimes and Substrate pallets |
| `xqasm` | Rust | Assembler for the `.xqasm` text format |
| `xqffi` | Python | PyO3 bindings that expose `xqvm` and `xqasm` to Python |
| `xqvm_py` | Python | Pure-Python reference VM, used as the conformance oracle |
| `xqcp` | Python | Constraint-programming DSL that compiles to `.xqasm` |
| `xqsa` | Python | Solver adapters for every supported backend |
| `xquad` | Python | Umbrella package with the interactive `Program` / `Session` / `RunResult` API and the `xquad` command: `xquad vm asm`, `dis`, `run`, `check` |

A written specification defines every behavior, and CI runs each conformance vector on both the Rust VM and the Python reference VM. If the two disagree, the build fails.

## Backends

| Backend | Hardware | Install |
| --- | --- | --- |
| Simulated annealing | CPU | `pip install xquad` |
| CUDA annealer | NVIDIA GPU | `pip install "xquad[cuda]"` |
| Metal annealer | Apple Silicon GPU | `pip install "xquad[metal]"` |
| D-Wave Advantage | Quantum annealer | `pip install "xquad[dwave]"` |
| Quip Network | Network-provided solvers | `pip install "xquad[quip]"` |

Extras compose: `pip install "xquad[cuda,dwave]"`. Prebuilt wheels for the `xqffi` bindings exist for Linux only, so on macOS and Windows `pip` builds them from source, which needs a [Rust toolchain](https://rustup.rs).

## Getting started

```sh
pip install xquad          # Python toolchain and the `xquad` command
```

The `xquad` command replaced the Rust `xqcli` binary in v0.4.5. If you installed `xqcli` with Cargo, run `cargo uninstall xqcli` so the old binary does not shadow `xquad` on your `PATH`.

Prebuilt Python wheels exist for Linux only. On Windows, use WSL2. See [Platform support](../compute/submit-a-job.md#platform-support) for macOS and for the native Windows fallback.

The full documentation covers installation, modeling, the instruction set, worked examples for a dozen classic problems, and the reference for every package.

To run a model on the Quip Network rather than on your own hardware, see [Submit Your First Compute Job](../compute/submit-a-job.md) and the XQuad book's [first-job tutorial](/docs/xquad/solving/quip-first-job.html).
