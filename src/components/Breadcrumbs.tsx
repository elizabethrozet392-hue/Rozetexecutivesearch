import React from 'react';
import { ChevronRight } from 'lucide-react';

interface BreadcrumbsProps {
  items: { label: string; path?: string }[];
  onNavigate: (path: string) => void;
  tone?: 'light' | 'dark';
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({
  items,
  onNavigate,
  tone = 'light',
}) => {
  const baseText = tone === 'dark' ? 'text-[#F7F5F0]/70' : 'text-[#737B86]';
  const activeText = tone === 'dark' ? 'text-[#C3A477]' : 'text-[#14243A]';
  const hoverText = tone === 'dark' ? 'hover:text-white' : 'hover:text-[#14243A]';

  return (
    <nav aria-label="Breadcrumb" className={`flex items-center gap-2 text-xs ${baseText}`}>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={item.label}>
            {idx > 0 && <ChevronRight className="w-3.5 h-3.5 opacity-60 shrink-0" />}
            {item.path && !isLast ? (
              <button
                type="button"
                onClick={() => onNavigate(item.path!)}
                className={`${hoverText} transition-colors cursor-pointer`}
              >
                {item.label}
              </button>
            ) : (
              <span className={`font-medium ${activeText}`}>{item.label}</span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
