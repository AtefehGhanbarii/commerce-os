"use client";

interface PriceRangeFilterProps {
  minPrice: string;
  maxPrice: string;
  onMinPriceChange: (value: string) => void;
  onMaxPriceChange: (value: string) => void;
}

export function PriceRangeFilter({
  minPrice,
  maxPrice,
  onMinPriceChange,
  onMaxPriceChange,
}: PriceRangeFilterProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-foreground">محدوده قیمت</h3>

      <div>
        <label
          htmlFor="min-price"
          className="mb-2 block text-xs text-muted-foreground"
        >
          حداقل قیمت (تومان)
        </label>

        <input
          id="min-price"
          type="number"
          min="0"
          value={minPrice}
          onChange={(event) => onMinPriceChange(event.target.value)}
          placeholder="مثلاً ۱۰۰۰۰۰"
          className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
        />
      </div>

      <div>
        <label
          htmlFor="max-price"
          className="mb-2 block text-xs text-muted-foreground"
        >
          حداکثر قیمت (تومان)
        </label>

        <input
          id="max-price"
          type="number"
          min="0"
          value={maxPrice}
          onChange={(event) => onMaxPriceChange(event.target.value)}
          placeholder="مثلاً ۵۰۰۰۰۰۰"
          className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
        />
      </div>
    </div>
  );
}
