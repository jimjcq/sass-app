

import { useEffect, useState } from "react";

interface Props {
  price: number;
  minPrice: number;
  maxPrice: number;
  onChange: (price: number) => void;
}

export default function ServicePriceInput({
  price,
  minPrice,
  maxPrice,
  onChange,
}: Props) {
  const [value, setValue] = useState(String(price));

  useEffect(() => {
    setValue(String(price));
  }, [price]);

  function handleBlur() {
    const parsed = Number(value);

    if (value.trim() === "" || !Number.isFinite(parsed)) {
      setValue(String(price));
      return;
    }

    const validPrice = Math.min(
      maxPrice,
      Math.max(minPrice, parsed)
    );

    setValue(validPrice.toFixed(2));
    onChange(validPrice);
  }

  return (
    <div className="flex items-center gap-1">
      <span className="text-sm text-neutral-400">S/</span>

      <input
        type="number"
        min={minPrice}
        max={maxPrice}
        step="0.01"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={handleBlur}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.currentTarget.blur();
          }
        }}
        className="w-24 rounded-lg border border-neutral-200 px-2 py-2 text-right text-sm font-semibold outline-none focus:border-neutral-500"
      />
    </div>
  );
}
