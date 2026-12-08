import React from 'react';
import { Filter, Search } from 'lucide-react';

export interface FilterChipItem {
  id: string;
  label: string;
}

interface CollectionFilterBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  filterLabel: string;
  items: FilterChipItem[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export const CollectionFilterBar: React.FC<CollectionFilterBarProps> = ({
  searchQuery,
  onSearchChange,
  searchPlaceholder,
  filterLabel,
  items,
  selectedId,
  onSelect,
}) => {
  return (
    <div className="bg-[#FAF7F0] p-5 sm:p-6 rounded-2xl border border-[#DDD2BE] shadow-xs space-y-4">
      <div className="relative w-full max-w-md">
        <Search
          className="w-4 h-4 text-[#6B6155] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DDD2BE] bg-[#FAF6EE] text-[#23211E] placeholder:text-[#786E62] focus:bg-white focus:border-[#984323] focus:outline-none focus:ring-2 focus:ring-[#984323]/20 text-sm min-h-[44px] transition-colors"
        />
      </div>

      <div className="pt-1 border-t border-[#EAE1CF] flex flex-col sm:flex-row sm:items-start gap-3">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#6B6155] pt-2 shrink-0">
          <Filter className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{filterLabel}</span>
        </div>

        <div
          role="group"
          aria-label={filterLabel}
          className="flex flex-wrap items-center gap-2.5 w-full"
        >
          {items.map((item) => {
            const isActive = selectedId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelect(item.id)}
                className={`px-4 py-2 rounded-full text-xs font-semibold leading-snug transition-colors cursor-pointer min-h-[38px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#984323] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F0] ${
                  isActive
                    ? 'bg-[#984323] text-[#FAF6EE] border border-[#984323] shadow-xs'
                    : 'bg-[#F4EDE0] text-[#2B2723] border border-[#DDD2BE] hover:bg-[#EAE0CE] hover:border-[#C5B49A]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
