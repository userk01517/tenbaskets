"use client";

import { Category, DietaryInfo, DIETARY_LABELS } from "@/types/catalog";

interface FiltersState {
  search: string; category: string; dietary: string;
  min_price: string; max_price: string; ordering: string;
}
interface Props {
  filters: FiltersState; categories: Category[];
  onChange: (f: FiltersState) => void; onReset: () => void;
}

const ORDERING_OPTIONS = [
  { value:"-created_at", label:"Newest first" }, { value:"price", label:"Price: low to high" },
  { value:"-price", label:"Price: high to low" }, { value:"name", label:"Name: A–Z" }, { value:"-name", label:"Name: Z–A" },
];
const DIETARY_OPTIONS: { value: DietaryInfo; label: string }[] = [
  { value:"NONE", label:"All" }, { value:"VEGAN", label:"Vegan" }, { value:"GLUTEN_FREE", label:"Gluten Free" },
  { value:"SUGAR_FREE", label:"Sugar Free" }, { value:"EGGLESS", label:"Eggless" },
];

const inp = { border:"1px solid #4B1A2F", background:"#2D0C19", color:"#FFF6F8" } as React.CSSProperties;

export default function ProductFiltersPanel({ filters, categories, onChange, onReset }: Props) {
  const set = (key: keyof FiltersState, value: string) => onChange({ ...filters, [key]: value });
  return (
    <aside className="rounded-2xl p-5 space-y-6" style={{ background:"#2D0C19", border:"1px solid #4B1A2F" }}>
      <div className="flex items-center justify-between">
        <h2 className="font-semibold" style={{ color:"#FFF6F8" }}>Filters</h2>
        <button onClick={onReset} className="text-xs font-medium" style={{ color:"#D15A7B" }}>Reset all</button>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1" style={{ color:"#EAD9DF" }}>Search</label>
        <input type="search" value={filters.search} onChange={e => set("search",e.target.value)}
          placeholder="search...." className="w-full px-3 py-2 text-sm rounded-lg outline-none" style={inp} />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1" style={{ color:"#EAD9DF" }}>Sort by</label>
        <select value={filters.ordering} onChange={e => set("ordering",e.target.value)}
          className="w-full px-3 py-2 text-sm rounded-lg outline-none" style={inp}>
          {ORDERING_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
      </div>
    </aside>
  );
}
