

import { Layers } from "lucide-react";

export default function ClientsHeader() {
  return (
    <header className="flex flex-col gap-5">
      {/* Contexto */}
      <div className="flex items-center gap-2 text-neutral-400">
        <Layers size={19} strokeWidth={1.8} />
        <span className="text-sm font-medium">
          Gestión del negocio
        </span>
      </div>

      {/* Título */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-neutral-950 dark:text-white sm:text-4xl">
          Clientes
        </h1>

        <p className="max-w-2xl text-base leading-relaxed text-neutral-500 dark:text-neutral-400 sm:text-lg">
          Administra la información y el historial de tus clientas.
        </p>
      </div>
    </header>
  );
}

