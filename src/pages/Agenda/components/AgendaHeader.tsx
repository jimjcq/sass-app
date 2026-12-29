
import { CalendarDays, Layers } from "lucide-react";

export default function AgendaHeader() {
  return (
    <header className="space-y-3">
      {/* Contexto */}
      <div className="flex items-center gap-2 text-neutral-400">
        <Layers size={14} strokeWidth={1.8} />
        <span className="text-[10px] font-medium tracking-wide sm:text-xs">
          Gestión del negocio
        </span>
      </div>

      {/* Título */}
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <CalendarDays
            size={18}
            strokeWidth={1.8}
            className="text-neutral-400 sm:hidden"
          />

          <h1 className="text-xl font-bold tracking-tight text-neutral-950 dark:text-white sm:text-2xl">
            Agenda
          </h1>
        </div>

        <p className="text-xs text-neutral-500 dark:text-neutral-400 sm:text-sm">
          Organiza tus citas y administra tus reservas.
        </p>
      </div>
    </header>
  );
}

