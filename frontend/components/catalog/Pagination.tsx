"use client";

export default function Pagination({ currentPage, totalPages, onPageChange }: {
  currentPage: number; totalPages: number; onPageChange: (p: number) => void;
}) {
  if (totalPages <= 1) return null;
  const pages: (number | "...")[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (currentPage > 3) pages.push("...");
    for (let i = Math.max(2, currentPage-1); i <= Math.min(totalPages-1, currentPage+1); i++) pages.push(i);
    if (currentPage < totalPages-2) pages.push("...");
    pages.push(totalPages);
  }
  const btn = { border:"1px solid #EDD9BA", color:"#8B6F5E", background:"#FDF6EC" } as React.CSSProperties;
  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-1 mt-8">
      <button onClick={() => onPageChange(currentPage-1)} disabled={currentPage===1}
        aria-label="Previous" className="p-2 rounded-lg transition-colors disabled:opacity-40" style={btn}>
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      {pages.map((p, i) =>
        p === "..." ? (
          <span key={`e-${i}`} className="px-2 text-sm" style={{ color:"#8B6F5E" }}>…</span>
        ) : (
          <button key={p} onClick={() => onPageChange(p as number)}
            aria-current={p===currentPage?"page":undefined}
            className="w-9 h-9 text-sm rounded-lg font-medium transition-colors"
            style={p===currentPage
              ? { background:"#2C1810", color:"#F5ECD7" }
              : btn}>
            {p}
          </button>
        )
      )}
      <button onClick={() => onPageChange(currentPage+1)} disabled={currentPage===totalPages}
        aria-label="Next" className="p-2 rounded-lg transition-colors disabled:opacity-40" style={btn}>
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </nav>
  );
}
