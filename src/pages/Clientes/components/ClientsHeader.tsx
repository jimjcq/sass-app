

import { Layers, Plus } from "lucide-react";
import { motion } from "motion/react";

interface Props {
  onNew: () => void;
}

export default function ClientsHeader({ onNew }: Props) {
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

      {/* Botón compacto */}
      <motion.button
        type="button"
        onClick={onNew}
        whileTap={{ scale: 0.97 }}
        transition={{ duration: 0.15 }}
        className="
          inline-flex h-11 w-fit items-center justify-center gap-2
          self-start rounded-xl bg-neutral-950
          px-5 text-sm font-semibold text-white
          shadow-sm transition-colors duration-150
          hover:bg-neutral-800
          focus-visible:outline-none focus-visible:ring-2
          focus-visible:ring-neutral-400 focus-visible:ring-offset-2
          dark:bg-white dark:text-neutral-950
          dark:hover:bg-neutral-200
        "
      >
        <Plus size={19} strokeWidth={2.2} />
        Nuevo cliente
      </motion.button>
    </header>
  );
}

