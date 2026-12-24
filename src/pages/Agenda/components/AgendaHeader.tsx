import { CalendarDays, Layers, Plus } from "lucide-react";
import { motion } from "motion/react";

interface Props {
  onCreate: () => void;
}

export default function AgendaHeader({ onCreate }: Props) {
  return (
    <header className="space-y-5">
      {/* Contexto */}
      <div className="flex items-center gap-2 text-neutral-400">
        <Layers size={16} strokeWidth={1.8} />
        <span className="text-xs font-medium tracking-wide">
          Gestión del negocio
        </span>
      </div>

      {/* Título y acción */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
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

        {/* Nueva cita */}
        <motion.button
          type="button"
          onClick={onCreate}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.15 }}
          className="
            inline-flex h-11 w-full shrink-0 items-center justify-center gap-2
            rounded-xl bg-neutral-950 px-5
            text-sm font-semibold text-white
            shadow-sm transition-colors
            hover:bg-neutral-800
            focus-visible:outline-none focus-visible:ring-2
            focus-visible:ring-neutral-400 focus-visible:ring-offset-2
            sm:w-auto
            dark:bg-white dark:text-neutral-950
            dark:hover:bg-neutral-200
          "
        >
          <Plus size={19} strokeWidth={2.2} />
          Nueva cita
        </motion.button>
      </div>
    </header>
  );
}
