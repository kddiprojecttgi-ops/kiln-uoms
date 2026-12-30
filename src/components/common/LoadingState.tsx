interface TableSkeletonProps {
  columns: number;
  rows?: number;
}

export function TableSkeleton({ columns, rows = 8 }: TableSkeletonProps) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rIdx) => (
        <tr key={rIdx} className="border-b border-slate-100">
          {Array.from({ length: columns }).map((__, cIdx) => (
            <td key={cIdx} className="px-2.5 py-3">
              <div
                className={`h-3.5 rounded-full bg-slate-200/75 animate-pulse ${
                  cIdx === 0 ? 'w-6 mx-auto' : ''
                }`}
                style={
                  cIdx === 0
                    ? undefined
                    : { width: `${55 + ((rIdx * 13 + cIdx * 17) % 35)}%` }
                }
              />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
