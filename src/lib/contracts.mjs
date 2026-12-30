/*
 * The boundary for src/data/contracts.mjs, and the one place its rows become table cells. The
 * reference page (src/components/contract-table.tsx), the QuipSwap table and every Markdown
 * twin go through rowsOf(), so the page and what agents read cannot say different things.
 */
import { z } from "zod";

/** Mixed case is what an EIP-55 checksum looks like; scripts/check-contracts.mjs proves the sum. */
const address = z
  .string()
  .regex(/^0x[0-9a-fA-F]{40}$/, "not a 20-byte hex address")
  .refine((value) => /[a-f]/.test(value) && /[A-F]/.test(value), "not checksummed (EIP-55 addresses are mixed case)");

const url = z.url({ protocol: /^https$/ });

const schema = z
  .object({
    upstream: z.array(
      z.object({ label: z.string(), repo: z.string(), path: z.string(), commit: z.string().regex(/^[0-9a-f]{40}$/) }),
    ),
    origin: url,
    chains: z.array(
      z.object({
        id: z.number().int().positive(),
        name: z.string(),
        network: z.enum(["mainnet", "testnet"]),
        explorerName: z.string(),
        explorer: url,
        rpc: url,
      }),
    ),
    audits: z.record(
      z.string(),
      z.object({ name: z.string(), report: url, repo: z.string(), commit: z.string().regex(/^[0-9a-f]{7,40}$/) }),
    ),
    contracts: z.array(
      z.object({
        id: z.string(),
        product: z.enum(["QuipSwap", "Quip Accounts"]),
        name: z.string(),
        kind: z.enum(["contract", "proxy", "implementation"]),
        callable: z.boolean(),
        role: z.string(),
        address,
        chains: z.array(z.number().int()).nonempty(),
        proxy: z.string().optional(),
        version: z.string(),
        status: z.string(),
        repo: z.string(),
        path: z.string(),
        abi: z.object({ name: z.string(), module: z.string() }).optional(),
        audit: z.string().optional(),
      }),
    ),
  })
  .superRefine((data, context) => {
    const issue = (message) => context.addIssue({ code: "custom", message });
    const chainIds = new Set(data.chains.map((chain) => chain.id));
    const byId = new Map(data.contracts.map((contract) => [contract.id, contract]));
    if (byId.size !== data.contracts.length) issue("contract ids must be unique");
    const seen = new Set();
    for (const contract of data.contracts) {
      for (const chain of contract.chains) {
        if (!chainIds.has(chain)) issue(`${contract.id}: unknown chain ${chain}`);
        const key = `${chain}:${contract.address.toLowerCase()}`;
        if (seen.has(key)) issue(`${contract.id}: ${contract.address} is listed twice on chain ${chain}`);
        seen.add(key);
      }
      if (contract.kind === "proxy" && !contract.callable) issue(`${contract.id}: a proxy is what integrators call`);
      if (contract.kind === "implementation" && contract.callable) issue(`${contract.id}: an implementation is not called directly`);
      if (contract.audit && !data.audits[contract.audit]) issue(`${contract.id}: unknown audit ${contract.audit}`);
      if (contract.proxy) {
        const proxy = byId.get(contract.proxy);
        if (contract.kind !== "implementation") issue(`${contract.id}: only an implementation names a proxy`);
        if (proxy?.kind !== "proxy") issue(`${contract.id}: ${contract.proxy} is not a proxy`);
        else if (proxy.chains.join() !== contract.chains.join()) issue(`${contract.id}: must be on the same chains as ${proxy.id}`);
      }
    }
  });

/** @param {unknown} input */
export function parseContractData(input) {
  return schema.parse(input);
}

/** @typedef {ReturnType<typeof parseContractData>} ContractData */

export const KIND_LABEL = {
  contract: "Contract, call it directly",
  proxy: "Proxy, call this address",
  implementation: "Implementation, do not call",
};

const NAME_SUFFIX = { contract: "", proxy: " proxy", implementation: " implementation" };

/**
 * One row per contract and chain, in the data file's order within each chain.
 *
 * @param {ContractData} data
 * @param {{ network?: "mainnet" | "testnet", chains?: number[], ids?: string[], callable?: boolean }} [filter]
 */
export function rowsOf(data, filter = {}) {
  const chains = data.chains.filter(
    (chain) => (!filter.network || chain.network === filter.network) && (!filter.chains || filter.chains.includes(chain.id)),
  );
  return chains.flatMap((chain) =>
    data.contracts
      .filter(
        (contract) =>
          contract.chains.includes(chain.id) &&
          (!filter.ids || filter.ids.includes(contract.id)) &&
          (filter.callable === undefined || contract.callable === filter.callable),
      )
      .map((contract) => {
        const audit = contract.audit ? data.audits[contract.audit] : undefined;
        return {
          key: `${contract.id}-${chain.id}`,
          id: contract.id,
          product: contract.product,
          name: contract.name,
          label: `${contract.name}${NAME_SUFFIX[contract.kind]}`,
          kind: contract.kind,
          kindLabel: KIND_LABEL[contract.kind],
          callable: contract.callable,
          role: contract.role,
          chain,
          address: contract.address,
          explorerUrl: `${chain.explorer}/address/${contract.address}`,
          version: contract.version,
          status: contract.status,
          repo: contract.repo,
          path: contract.path,
          sourceUrl: `${data.origin}/${contract.repo}/-/blob/main/${contract.path}`,
          abi: contract.abi,
          audit,
        };
      }),
  );
}

/** @typedef {ReturnType<typeof rowsOf>[number]} ContractRow */

/**
 * The page's view: one record per contract, listing every chain it is on, mainnet chains first
 * (the data file's chain order). Rows merge only when address, version and status are all the
 * same, so a chain that ever differs gets a record of its own, named by its chains.
 *
 * Anchors: `<contract>` on the first record and `<contract>-2` and on for a split; every chain
 * keeps `<contract>-<chain ID>`; and `<contract>-mainnet` and `<contract>-testnet`, from when
 * the page had a section per network, land on the first record holding a chain of that network.
 *
 * @param {ReturnType<typeof rowsOf>} rows
 */
export function recordsOf(rows) {
  /** @type {Map<string, ContractRow & { key: string, chains: (ContractRow["chain"] & { explorerUrl: string, anchor: string })[] }>} */
  const records = new Map();
  for (const row of rows) {
    const key = [row.id, row.address, row.version, row.status].join("|");
    const record = records.get(key);
    const chain = { ...row.chain, explorerUrl: row.explorerUrl, anchor: `${row.id}-${row.chain.id}` };
    if (record) record.chains.push(chain);
    else records.set(key, { ...row, key, chains: [chain] });
  }
  const list = [...records.values()];
  const count = (id) => list.filter((record) => record.id === id).length;
  const seen = new Map();
  const claimed = new Set();
  return list.map((record) => {
    const index = (seen.get(record.id) ?? 0) + 1;
    seen.set(record.id, index);
    const legacy = [...new Set(record.chains.map((chain) => `${record.id}-${chain.network}`))].filter((anchor) => !claimed.has(anchor));
    for (const anchor of legacy) claimed.add(anchor);
    const names = record.chains.map((chain) => chain.name);
    return {
      ...record,
      anchor: index === 1 ? record.id : `${record.id}-${index}`,
      legacyAnchors: legacy,
      onlyOn: count(record.id) > 1 ? `on ${names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0]}` : undefined,
    };
  });
}

/** Every address the site may publish, lowercased: the embargo guard's allowlist. */
export function publishedAddresses(data) {
  return new Set(data.contracts.map((contract) => contract.address.toLowerCase()));
}

export const upstreamUrlOf = (data, source) => `${data.origin}/${source.repo}/-/blob/${source.commit}/${source.path}`;

// ---------- Markdown, for the twins and the generated Documentation pages ----------

const markdownTable = (head, rows) =>
  [`| ${head.join(" | ")} |`, `| ${head.map(() => "---").join(" | ")} |`, ...rows.map((row) => `| ${row.join(" | ")} |`)].join("\n");

export const NO_AUDIT = "No audit listed";

/** The reference page's table, as Markdown. Same columns and words as the rendered table. */
export function deploymentTableMarkdown(rows) {
  return markdownTable(
    ["Contract", "Network", "Role", "Address", "Version", "Status", "Source", "Audit"],
    rows.map((row) => [
      `${row.product} ${row.label}`,
      `${row.chain.name}, chain ID ${row.chain.id}${row.chain.network === "testnet" ? ", testnet" : ""}`,
      `${row.kindLabel}. ${row.role}`,
      `\`${row.address}\` ([${row.chain.explorerName}](${row.explorerUrl}))`,
      `\`${row.version}\``,
      row.status,
      [`[${row.repo}](${row.sourceUrl})`, row.abi ? `\`${row.abi.name}\` from \`${row.abi.module}\`` : ""].filter(Boolean).join(", "),
      row.audit ? `[${row.audit.name}](${row.audit.report}), source at \`${row.audit.commit}\`` : NO_AUDIT,
    ]),
  );
}

/** The QuipSwap "Contracts and fees" table: one row per chain, as that page has always shown it. */
export function quipSwapTableMarkdown(data) {
  const omnibus = data.contracts.find((contract) => contract.id === "omnibus");
  const pick = (id) => data.contracts.find((contract) => contract.id === id).address;
  return markdownTable(
    ["Network", "Chain ID", "Omnibus", "WalletFactory", "Keyed-route verifier", "Version label"],
    data.chains
      .filter((chain) => omnibus.chains.includes(chain.id))
      .map((chain) => [
        chain.network === "testnet" ? `${chain.name} (testnet)` : chain.name,
        String(chain.id),
        `\`${omnibus.address}\``,
        `\`${pick("wallet-factory")}\``,
        `\`${pick("swap-verifier")}\``,
        `\`${omnibus.version}\``,
      ]),
  );
}

/*
 * A line in a docs/ page that the sync replaces with a table from the data file. An HTML
 * comment, so it is invisible anywhere the source is read as plain Markdown.
 */
export const TABLE_MARKER = /^<!-- contracts-table: ([a-z-]+) -->$/gm;

export function expandTableMarkers(markdown, data, label) {
  return markdown.replace(TABLE_MARKER, (_, name) => {
    if (name === "quipswap") return quipSwapTableMarkdown(data);
    throw new Error(`${label}: unknown contracts table "${name}"`);
  });
}
