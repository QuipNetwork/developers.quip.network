import { CONTRACT_DATA } from "@/data/contracts.mjs";
import { NO_AUDIT, rowsOf } from "@/lib/contracts.mjs";
import { CopyAddress } from "./copy-address";

const COLUMNS = ["Contract", "Network", "Role", "Address", "Version", "Source", "Audit"];

/*
 * Deployed contracts for one network, from src/data/contracts.mjs. Rendered as the docs'
 * records-wide table, the layout DESIGN.md gives tables of addresses: label and value at every
 * width. The Markdown twin prints the same rows through deploymentTableMarkdown().
 */
export function ContractTable({ network }: { network: "mainnet" | "testnet" }) {
  const rows = rowsOf(CONTRACT_DATA, { network });
  return (
    <div className="quip-table">
      <table data-layout="records-wide" data-contracts={network}>
        <thead>
          <tr>
            {COLUMNS.map((column) => (
              <th key={column}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key} id={`${row.id}-${row.chain.id}`}>
              <td data-label="Contract">
                {row.product} {row.label}
              </td>
              <td data-label="Network">
                {row.chain.name}, chain ID {row.chain.id}
              </td>
              <td data-label="Role">
                {row.kindLabel}. {row.role}
              </td>
              <td data-label="Address">
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <code className="break-all">{row.address}</code>
                  <span className="flex items-center gap-3">
                    <CopyAddress address={row.address} label={`${row.chain.name} ${row.label}`} />
                    <a href={row.explorerUrl} target="_blank" rel="noopener noreferrer">
                      Explorer
                    </a>
                  </span>
                </span>
              </td>
              <td data-label="Version">
                <span>
                  <code>{row.version}</code>, {row.status.toLowerCase()}
                </span>
              </td>
              <td data-label="Source">
                <span>
                  <a href={row.sourceUrl} target="_blank" rel="noopener noreferrer">
                    {row.repo}
                  </a>
                  {row.abi && (
                    <>
                      , <code>{row.abi.name}</code> from <code>{row.abi.module}</code>
                    </>
                  )}
                </span>
              </td>
              <td data-label="Audit">
                <span>
                  {row.audit ? (
                    <>
                      <a href={row.audit.report} target="_blank" rel="noopener noreferrer">
                        {row.audit.name}
                      </a>
                      , source at <code>{row.audit.commit}</code>
                    </>
                  ) : (
                    NO_AUDIT
                  )}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
