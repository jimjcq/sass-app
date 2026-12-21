

import { CalendarDays, Plus } from "lucide-react";
import { motion } from "motion/react";

interface Props {
  onCreate: () => void;
}

export default function AgendaHeader({ onCreate }: Props) {
  return (
    <header className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-white">
          <CalendarDays size={22} strokeWidth={1.9} />
        </div>

        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white sm:text-2xl">
            Agenda
          </h1>
          <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400 sm:text-sm">
            Organiza tus citas
          </p>
        </div>
      </div>

      <motion.button
        type="button"
        onClick={onCreate}
        whileTap={{ scale: 0.96 }}
        transition={{ duration: 0.12 }}
        className="
          inline-flex h-11 shrink-0 items-center justify-center gap-2
          rounded-xl bg-neutral-900 px-3.5
          text-sm font-semibold text-white
          shadow-sm shadow-neutral-900/10
          transition-colors duration-150
          hover:bg-neutral-800
          focus-visible:outline-none focus-visible:ring-2
          focus-visible:ring-neutral-400 focus-visible:ring-offset-2
          dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200
        "
      >
        <Plus size={18} strokeWidth={2.3} />
        <span>Nueva cita</span>
      </motion.button>
    </header>
  );
}

