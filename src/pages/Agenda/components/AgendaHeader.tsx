

import { CalendarDays, Layers } from "lucide-react";

export default function AgendaHeader() {
  return (
    <header className="space-y-5">
      {/* Contexto */}
      <div className="flex items-center gap-2 text-neutral-400">
        <Layers size={16} strokeWidth={1.8} />
        <span className="text-xs font-medium tracking-wide">
          Gestión del negocio
        </span>
      </div>

      {/* Título */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <CalendarDays
            size={22}
            strokeWidth={1.8}
            className="text-neutral-400 sm:hidden"
          />

          <h1 className="text-2xl font-bold tracking-tight text-neutral-950 dark:text-white sm:text-3xl">
            Agenda
          </h1>
        </div>

        <p className="text-sm text-neutral-500 dark:text-neutral-400 sm:text-base">
          Organiza tus citas y administra tus reservas.
        </p>
      </div>
    </header>
  );
}

