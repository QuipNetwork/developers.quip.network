import { Fragment } from "react";
import { CONTRACT_DATA } from "@/data/contracts.mjs";
import { NO_AUDIT, recordsOf, rowsOf } from "@/lib/contracts.mjs";
import { CopyAddress } from "./copy-address";

const COLUMNS = ["Contract", "Address", "Chains", "Role", "Version", "Status", "Source", "Audit"];

/* Clears the top bar and the sticky section strip, so a link to a record or a chain lands in view. */
const ANCHOR = "scroll-mt-[calc(var(--fd-docs-row-2,96px)+72px)]";

/*
 * Deployed contracts from src/data/contracts.mjs: the ones integrators call, or the
 * implementations and verifiers behind them. One record per contract, with every chain it is
 * on, mainnet first, in the docs' records-wide table, the layout DESIGN.md gives tables of addresses. Each
 * value sits in one span, because the cell is a two-column grid and a loose fragment would take
 * a grid cell of its own. The Markdown twin prints one row per chain instead.
 */
export function ContractTable({ group }: { group: "call" | "supporting" }) {
  const records = recordsOf(rowsOf(CONTRACT_DATA, { callable: group === "call" }));
  return (
    <div className="quip-table">
      <table data-layout="records-wide" data-contracts={group}>
        <thead>
          <tr>
            {COLUMNS.map((column) => (
              <th key={column}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {records.map((record) => (
            <tr key={record.key} id={record.anchor} className={ANCHOR}>
              <td data-label="Contract">
                <span>
                  {record.legacyAnchors.map((anchor) => (
                    <span key={anchor} id={anchor} className={ANCHOR} />
                  ))}
                  <span className="font-normal text-(--color-fd-muted-foreground)">{record.product}</span> {record.label}
                  {record.onlyOn && <span className="font-normal text-(--color-fd-muted-foreground)"> {record.onlyOn}</span>}
                </span>
              </td>
              <td data-label="Address">
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <code className="min-w-0 text-[13px] font-medium select-all [overflow-wrap:anywhere] sm:text-[14px]">{record.address}</code>
                  <CopyAddress address={record.address} label={record.label} />
                </span>
              </td>
              <td data-label="Chains">
                <span className="grid grid-cols-[max-content_max-content] gap-x-4 gap-y-1">
                  {record.chains.map((chain) => (
                    <Fragment key={chain.id}>
                      <span id={chain.anchor} className={ANCHOR}>
                        {chain.name}, chain ID {chain.id}
                        {chain.network === "testnet" && ", testnet"}
                      </span>
                      <a href={chain.explorerUrl} target="_blank" rel="noopener noreferrer">
                        {chain.explorerName}
                      </a>
                    </Fragment>
                  ))}
                </span>
              </td>
              <td data-label="Role">
                <span>{record.role}</span>
              </td>
              <td data-label="Version">
                <span>
                  <code>{record.version}</code>
                </span>
              </td>
              <td data-label="Status">
                <span>{record.status}</span>
              </td>
              <td data-label="Source">
                <span>
                  <a href={record.sourceUrl} target="_blank" rel="noopener noreferrer">
                    {record.repo}
                  </a>
                  {record.abi && (
                    <>
                      , <code className="whitespace-nowrap">{record.abi.name}</code> from{" "}
                      <code className="whitespace-nowrap">{record.abi.module}</code>
                    </>
                  )}
                </span>
              </td>
              <td data-label="Audit">
                {record.audit ? (
                  <span>
                    <a href={record.audit.report} target="_blank" rel="noopener noreferrer">
                      {record.audit.name}
                    </a>
                    , source at <code>{record.audit.commit}</code>
                  </span>
                ) : (
                  <span className="text-(--color-fd-muted-foreground)">{NO_AUDIT}</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
