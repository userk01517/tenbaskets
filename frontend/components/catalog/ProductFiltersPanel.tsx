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

const inp = { border:"1px solid #EDD9BA", background:"#FDF6EC", color:"#2C1810" } as React.CSSProperties;

export default function ProductFiltersPanel({ filters, categories, onChange, onReset }: Props) {
  const set = (key: keyof FiltersState, value: string) => onChange({ ...filters, [key]: value });
  return (
    <aside className="rounded-2xl p-5 space-y-6" style={{ background:"#FDF6EC", border:"1px solid #EDD9BA" }}>
      <div className="flex items-center justify-between">
        <h2 className="font-semibold" style={{ color:"#2C1810" }}>Filters</h2>
        <button onClick={onReset} className="text-xs font-medium" style={{ color:"#C4846A" }}>Reset all</button>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1" style={{ color:"#4A3728" }}>Search</label>
        <input type="search" value={filters.search} onChange={e => set("search",e.target.value)}
          placeholder="e.g. sourdough" className="w-full px-3 py-2 text-sm rounded-lg outline-none" style={inp} />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1" style={{ color:"#4A3728" }}>Category</label>
        <select value={filters.category} onChange={e => set("category",e.target.value)}
          className="w-full px-3 py-2 text-sm rounded-lg outline-none" style={inp}>
          <option value="">All categories</option>
          {categories.map(cat => (
            <optgroup key={cat.id} label={cat.name}>
              <option value={cat.slug}>{cat.name}</option>
              {cat.children.map(child => <option key={child.id} value={child.slug}>&nbsp;&nbsp;{child.name}</option>)}
            </optgroup>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium mb-2" style={{ color:"#4A3728" }}>Dietary</label>
        <div className="flex flex-wrap gap-2">
          {DIETARY_OPTIONS.map(opt => (
            <button key={opt.value} onClick={() => set("dietary",opt.value)}
              className="px-3 py-1 text-xs rounded-full border transition-colors"
              style={filters.dietary === opt.value
                ? { background:"#2C1810", color:"#F5ECD7", border:"1px solid #2C1810" }
                : { background:"#FDF6EC", color:"#8B6F5E", border:"1px solid #EDD9BA" }}>
              {opt.label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1" style={{ color:"#4A3728" }}>Price range (Rs.)</label>
        <div className="flex items-center gap-2">
          <input type="number" value={filters.min_price} onChange={e => set("min_price",e.target.value)}
            placeholder="Min" min={0} className="w-full px-3 py-2 text-sm rounded-lg outline-none" style={inp} />
          <span className="text-sm" style={{ color:"#8B6F5E" }}>–</span>
          <input type="number" value={filters.max_price} onChange={e => set("max_price",e.target.value)}
            placeholder="Max" min={0} className="w-full px-3 py-2 text-sm rounded-lg outline-none" style={inp} />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1" style={{ color:"#4A3728" }}>Sort by</label>
        <select value={filters.ordering} onChange={e => set("ordering",e.target.value)}
          className="w-full px-3 py-2 text-sm rounded-lg outline-none" style={inp}>
          {ORDERING_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
      </div>
    </aside>
  );
}
