

import { Plus, Users } from "lucide-react";

interface Props {
  onNew: () => void;
}

export default function ClientsHeader({ onNew }: Props) {
  return (
    <header className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <Users
            size={23}
            strokeWidth={1.8}
            className="shrink-0 text-neutral-700 dark:text-neutral-300"
          />
          <h1 className="text-xl font-semibold tracking-tight text-neutral-900 dark:text-white sm:text-2xl">
            Clientes
          </h1>
        </div>

        <p className="mt-1 text-xs text-neutral-500 sm:text-sm">
          Administra la información de tus clientas.
        </p>
      </div>

      <button
        type="button"
        onClick={onNew}
        className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-neutral-900 px-3 text-sm font-medium text-white shadow-sm transition-colors duration-150 hover:bg-neutral-800 active:scale-[0.97] dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200 sm:h-11 sm:gap-2 sm:px-4"
      >
        <Plus size={18} />
        <span className="sm:hidden">Nuevo</span>
        <span className="hidden sm:inline">Nuevo cliente</span>
      </button>
    </header>
  );
}

