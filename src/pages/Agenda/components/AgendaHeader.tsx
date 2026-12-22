

import { Layers, Plus } from "lucide-react";
import { motion } from "motion/react";

interface Props {
  onCreate: () => void;
}

export default function AgendaHeader({ onCreate }: Props) {
  return (
    <header className="flex flex-col gap-5">
      {/* Contexto */}
      <div className="flex items-center gap-2 text-neutral-400">
        <Layers size={19} strokeWidth={1.8} />
        <span className="text-sm font-medium">
          Gestión del negocio
        </span>
      </div>

      {/* Título y descripción */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-neutral-950 dark:text-white sm:text-4xl">
          Agenda
        </h1>

        <p className="max-w-2xl text-base leading-relaxed text-neutral-500 dark:text-neutral-400 sm:text-lg">
          Organiza tus citas y administra tus reservas.
        </p>
      </div>

      {/* Acción principal */}
      <motion.button
        type="button"
        onClick={onCreate}
        whileTap={{ scale: 0.985 }}
        transition={{ duration: 0.15 }}
        className="
          flex h-13 w-full items-center justify-center gap-2
          rounded-2xl bg-neutral-950 px-5
          text-base font-semibold text-white
          shadow-sm transition-colors
          hover:bg-neutral-800
          focus-visible:outline-none focus-visible:ring-2
          focus-visible:ring-neutral-400 focus-visible:ring-offset-2
          dark:bg-white dark:text-neutral-950
          dark:hover:bg-neutral-200
        "
      >
        <Plus size={21} strokeWidth={2.2} />
        Nueva cita
      </motion.button>
    </header>
  );
}

