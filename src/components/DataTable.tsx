import type { ReactNode } from 'react';

/** Tabla comparativa con datos duros (la que más citan las IA): se desliza de costado en el celular. */
export function DataTable({ caption, head, rows }: { caption: string; head: readonly string[]; rows: ReadonlyArray<{ key: string; cells: readonly ReactNode[] }> }) {
  return (
    <div className="blog-table-wrap" role="region" aria-label={caption} tabIndex={0}>
      <table className="blog-table">
        <caption>{caption}</caption>
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key}>
              {r.cells.map((cell, j) =>
                j === 0 ? (
                  <th key={j} scope="row">
                    {cell}
                  </th>
                ) : (
                  <td key={j}>{cell}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
