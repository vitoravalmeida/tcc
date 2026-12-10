
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  ariaLabel?: string;
}

function getVisiblePages(
  currentPage: number,
  totalPages: number
): (number | "...")[] {

  // Se houver até 7 páginas, mostra todas
  if (totalPages <= 7) {
    return Array.from(
      { length: totalPages },
      (_, index) => index + 1
    );
  }

  let pages: number[];

  if (currentPage <= 3) {
    pages = [1, 2, 3, totalPages];
  } else if (currentPage >= totalPages - 2) {
    pages = [
      1,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  } else {
    pages = [
      1,
      currentPage - 1,
      currentPage,
      currentPage + 1,
      totalPages,
    ];
  }

  const result: (number | "...")[] = [];

  
  pages.forEach((page, index) => {
    if (index > 0) {
      const gap = page - pages[index - 1];

      if (gap === 2) {
        result.push(page - 1);
      } else if (gap > 2) {
        result.push("...");
      }
    }

    result.push(page);
  });

  return result;
}

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  ariaLabel = "Paginação",
}: PaginationProps) {

  if (totalPages <= 1) return null;

  const visiblePages = getVisiblePages(
    currentPage,
    totalPages
  );

  return (
    <nav
      aria-label={ariaLabel}
      className="mt-8 flex items-center justify-center gap-2"
    >

      {/* Página anterior */}
      <button
        type="button"
        aria-label="Página anterior"
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-primary text-primary hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronLeft size={18} />
      </button>

      {/* Números das páginas */}
      {visiblePages.map((page, index) =>
        page === "..." ? (
          <span
            key={`dots-${index}`}
            className="px-1 text-text-secondary"
          >
            ...
          </span>
        ) : (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            aria-label={`Ir para página ${page}`}
            aria-current={
              currentPage === page ? "page" : undefined
            }
            className={`
              flex h-9 w-9 cursor-pointer items-center
              justify-center rounded-full border
              border-primary font-medium transition-colors
              ${
                currentPage === page
                  ? "bg-primary text-white"
                  : "bg-white text-primary hover:bg-secondary"
              }
            `}
          >
            {page}
          </button>
        )
      )}

      {/* Próxima página */}
      <button
        type="button"
        aria-label="Próxima página"
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-primary text-primary hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronRight size={18} />
      </button>

    </nav>
  );
}
