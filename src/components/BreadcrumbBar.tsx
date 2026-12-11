import Link from "next/link";
import { ChevronRight } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbBarProps {
  items: BreadcrumbItem[];
}

export function BreadcrumbBar({ items }: BreadcrumbBarProps) {
  return (
    <div className="w-full border-b border-[var(--color-border-subtle)] bg-[var(--color-breadcrumb-bg)]">
      <nav
        aria-label="Brotkrümel-Navigation"
        className="mx-auto flex min-h-[40px] max-w-[1140px] flex-wrap items-center gap-1.5 px-4 py-2 text-[13px] sm:px-6"
      >
        <Link
          href="/"
          className="font-medium text-[var(--color-action-teal)] hover:underline"
        >
          IDF Archiv
        </Link>

        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
              <ChevronRight
                className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-subtle)]"
                strokeWidth={2}
                aria-hidden="true"
              />
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="font-medium text-[var(--color-action-teal)] hover:underline"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className="truncate font-medium text-[var(--color-text-primary)]"
                >
                  {item.label}
                </span>
              )}
            </span>
          );
        })}
      </nav>
    </div>
  );
}
