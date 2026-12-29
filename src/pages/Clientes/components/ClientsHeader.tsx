

import { Layers } from "lucide-react";

export default function ClientsHeader() {
  return (
    <header className="flex flex-col gap-3">
      {/* Contexto */}
      <div className="flex items-center gap-2 text-neutral-400">
        <Layers size={14} strokeWidth={1.8} />
        <span className="text-[10px] font-medium tracking-wide sm:text-xs">
          Gestión del negocio
        </span>
      </div>

      {/* Título */}
      <div className="space-y-1">
        <h1 className="text-xl font-bold tracking-tight text-neutral-950 dark:text-white sm:text-2xl">
          Clientes
        </h1>

        <p className="max-w-2xl text-xs leading-relaxed text-neutral-500 dark:text-neutral-400 sm:text-sm">
          Administra la información y el historial de tus clientas.
        </p>
      </div>
    </header>
  );
}

