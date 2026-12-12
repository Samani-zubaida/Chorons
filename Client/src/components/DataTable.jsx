export default function DataTable({
  columns,
  data,
  ariaLabel = "Data table",
  emptyMessage = "No records found.",
}) {
  if (!data || data.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-[#D4D0C4] bg-[#FCFBF8] px-6 py-10 text-center text-sm text-[#636963]">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-[#D4D0C4] bg-[#FCFBF8]">
      <div tabIndex={0} role="region" aria-label={ariaLabel} className="table-wrapper">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-[#DBD8CD]/55 text-xs font-semibold uppercase tracking-wider text-[#334E41]">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className="border-b border-[#D4D0C4] px-4 py-3 whitespace-nowrap"
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E1D6] bg-[#FCFBF8] text-[#2D312E]">
            {data.map((row, idx) => (
              <tr
                key={row._id || idx}
                className="transition-colors hover:bg-[#F4F2EC]/70"
              >
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3.5 align-middle">
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
