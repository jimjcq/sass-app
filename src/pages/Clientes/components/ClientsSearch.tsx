

import { Search, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export default function ClientsSearch({ value, onChange }: Props) {
  return (
    <div className="relative">
      <Search
        size={18}
        strokeWidth={1.8}
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
      />

      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Buscar nombre, DNI o teléfono..."
        autoComplete="off"
        className="
          h-11 w-full rounded-xl
          border border-transparent
          bg-neutral-100
          pl-10 pr-11
          text-sm text-neutral-900
          outline-none
          transition-colors duration-150
          placeholder:text-neutral-400
          focus:border-neutral-200
          focus:bg-white
          focus:ring-2 focus:ring-neutral-100
          dark:bg-neutral-900
          dark:text-white
          dark:placeholder:text-neutral-500
          dark:focus:border-neutral-700
          dark:focus:bg-neutral-900
          dark:focus:ring-neutral-800
        "
      />

      <AnimatePresence initial={false}>
        {value && (
          <motion.button
            key="clear-search"
            type="button"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.12 }}
            onClick={() => onChange("")}
            aria-label="Limpiar búsqueda"
            className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-200 hover:text-neutral-700 active:scale-90 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
          >
            <X size={16} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

