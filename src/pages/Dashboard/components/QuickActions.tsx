

import { useNavigate } from "react-router-dom";
import {
  CalendarPlus,
  UserPlus,
  Wallet,
  ReceiptText,
} from "lucide-react";
import { motion } from "motion/react";

const actions = [
  {
    label: "Nueva cita",
    description: "Agendar una clienta",
    icon: CalendarPlus,
    path: "/agenda",
  },
  {
    label: "Nuevo cliente",
    description: "Registrar una clienta",
    icon: UserPlus,
    path: "/clientes",
  },
  {
    label: "Registrar adelanto",
    description: "Gestionar adelantos",
    icon: Wallet,
    path: "/clientes",
  },
  {
    label: "Crear venta",
    description: "Registrar una venta",
    icon: ReceiptText,
    path: "/ventas/nueva",
  },
];

export default function QuickActions() {
  const navigate = useNavigate();

  return (
    <section>
      <h2 className="mb-3 font-semibold text-neutral-900">
        Acciones rápidas
      </h2>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <motion.button
              key={action.label}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate(action.path)}
              className="flex min-h-24 items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-3 text-left transition-colors hover:border-neutral-300 sm:p-4"
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700">
                <Icon size={19} />
              </div>

              <div className="min-w-0">
                <p className="text-sm font-semibold text-neutral-900">
                  {action.label}
                </p>
                <p className="mt-1 text-xs text-neutral-500">
                  {action.description}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
