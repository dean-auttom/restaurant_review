import { CUISINE_TYPES, OCCASIONS, DINING_OPTIONS } from "../../../shared/constants";

export interface Filters {
  cuisineType: string;
  occasion: string;
  diningOption: string;
}

interface FilterSidebarProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

function FilterGroup({
  title,
  options,
  selected,
  onSelect,
}: {
  title: string;
  options: readonly string[];
  selected: string;
  onSelect: (v: string) => void;
}) {
  return (
    <div className="border-b border-border pb-5 mb-5 last:border-0 last:pb-0 last:mb-0">
      <p className="label-caps text-muted-foreground mb-3">{title}</p>
      <div className="flex flex-col gap-0">
        <button
          onClick={() => onSelect("")}
          className={`text-left text-sm px-3 py-2 border-l-2 transition-all duration-100 ${
            selected === ""
              ? "border-primary bg-primary/5 font-semibold text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
          }`}
        >
          All
        </button>
        {options.map((opt) => (
          <button
            key={opt}
            onClick={() => onSelect(selected === opt ? "" : opt)}
            className={`text-left text-sm px-3 py-2 border-l-2 transition-all duration-100 ${
              selected === opt
                ? "border-primary bg-primary/5 font-semibold text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function FilterSidebar({ filters, onChange }: FilterSidebarProps) {
  const activeCount = [filters.cuisineType, filters.occasion, filters.diningOption].filter(Boolean).length;

  return (
    <aside className="w-full">
      {/* Sidebar header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-primary" />
          <span className="label-caps font-bold">Filter</span>
        </div>
        {activeCount > 0 && (
          <button
            onClick={() => onChange({ cuisineType: "", occasion: "", diningOption: "" })}
            className="label-caps text-primary hover:underline"
          >
            Clear ({activeCount})
          </button>
        )}
      </div>

      <FilterGroup
        title="Cuisine Type"
        options={CUISINE_TYPES}
        selected={filters.cuisineType}
        onSelect={(v) => onChange({ ...filters, cuisineType: v })}
      />
      <FilterGroup
        title="Occasion"
        options={OCCASIONS}
        selected={filters.occasion}
        onSelect={(v) => onChange({ ...filters, occasion: v })}
      />
      <FilterGroup
        title="Dining Options"
        options={DINING_OPTIONS}
        selected={filters.diningOption}
        onSelect={(v) => onChange({ ...filters, diningOption: v })}
      />
    </aside>
  );
}
