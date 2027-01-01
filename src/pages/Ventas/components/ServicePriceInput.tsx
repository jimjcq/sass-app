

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
    <div
      className="
        inline-flex h-9 w-fit items-center
        overflow-hidden rounded-lg
        border border-neutral-200 bg-white
        transition-colors
        focus-within:border-neutral-400
        focus-within:ring-2 focus-within:ring-neutral-100
        dark:border-neutral-700 dark:bg-neutral-900
        dark:focus-within:ring-neutral-800
      "
    >
      <span className="pl-2.5 text-[11px] font-medium text-neutral-400">
        S/
      </span>

      <input
        type="number"
        inputMode="decimal"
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
        aria-label="Precio del servicio"
        className="
          h-full w-[76px] border-0 bg-transparent
          px-2 text-right text-[12px] font-semibold
          text-neutral-900 outline-none
          focus:ring-0
          dark:text-white
        "
      />
    </div>
  );
}

