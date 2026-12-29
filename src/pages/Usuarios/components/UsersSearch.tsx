import { Search, X } from "lucide-react";

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export default function UsersSearch({ value, onChange }: Props) {
  return (
    <div className="relative max-w-sm">
      <Search
        size={18}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
      />

      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Buscar por nombre, DNI o teléfono..."
        className="h-11 w-full rounded-xl border border-neutral-200 pl-10 pr-10 text-sm outline-none transition focus:border-neutral-400"
      />

      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Limpiar búsqueda"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}
