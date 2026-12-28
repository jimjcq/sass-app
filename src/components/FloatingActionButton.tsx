

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface FloatingAction {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
}

interface Props {
  actions: FloatingAction[];
}

export default function FloatingActionButton({ actions }: Props) {
  const [open, setOpen] = useState(false);

  const handleMainClick = () => {
    // Si solo hay una acción, ejecutarla directamente.
    if (actions.length === 1) {
      actions[0].onClick();
      return;
    }

    setOpen((current) => !current);
  };

  return (
    <div className="fixed bottom-[calc(6.5rem+env(safe-area-inset-bottom))] right-5 z-40 flex flex-col items-end gap-3 md:bottom-8 md:right-8">

      <AnimatePresence>
        {open && (
          <>
            {actions.map((action, index) => {
              const Icon = action.icon;

              return (
                <motion.button
                  key={action.label}
                  type="button"
                  initial={{ opacity: 0, y: 12, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.9 }}
                  transition={{
                    duration: 0.18,
                    delay: index * 0.035,
                  }}
                  onClick={() => {
                    setOpen(false);
                    action.onClick();
                  }}
                  className="flex items-center gap-3 rounded-full border border-neutral-200 bg-white py-3 pl-4 pr-5 text-sm font-semibold text-neutral-800 shadow-lg dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                >
                  {action.label}
                  <Icon size={19} />
                </motion.button>
              );
            })}
          </>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        aria-label={open ? "Cerrar acciones" : "Agregar"}
        aria-expanded={open}
        onClick={handleMainClick}
        whileTap={{ scale: 0.92 }}
        className="flex size-14 items-center justify-center rounded-full bg-neutral-950 text-white shadow-xl shadow-black/20 transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
      >
        <motion.span
          animate={{ rotate: open ? 45 : 0 }}
          transition={{ duration: 0.2 }}
        >
          {open ? <X size={25} /> : <Plus size={27} />}
        </motion.span>
      </motion.button>
    </div>
  );
}
