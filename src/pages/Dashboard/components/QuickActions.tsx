

import { useNavigate } from "react-router-dom";
import {
  CalendarPlus,
  UserPlus,
  ReceiptText,
} from "lucide-react";
import { motion } from "motion/react";

interface Props {
  onNewAppointment: () => void;
  onNewClient: () => void;
}

export default function QuickActions({
  onNewAppointment,
  onNewClient,
}: Props) {
  const navigate = useNavigate();

  const actions = [
    {
      label: "Crear venta",
      description: "Registrar una venta",
      icon: ReceiptText,
      onClick: () => navigate("/ventas/nueva"),
      featured: true,
    },
    {
      label: "Nueva cita",
      description: "Agendar una clienta",
      icon: CalendarPlus,
      onClick: onNewAppointment,
    },
    {
      label: "Nuevo cliente",
      description: "Registrar una clienta",
      icon: UserPlus,
      onClick: onNewClient,
    },
  ];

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
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={action.onClick}
              className={`flex min-h-24 items-center gap-3 rounded-2xl border p-3 text-left transition-all sm:p-4 ${
                action.featured
                  ? "border-neutral-900 bg-neutral-900 text-white shadow-md hover:bg-neutral-800"
                  : "border-neutral-200 bg-white text-neutral-900 hover:border-neutral-300"
              }`}
            >
              <div
                className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
                  action.featured
                    ? "bg-white/15 text-white"
                    : "bg-neutral-100 text-neutral-700"
                }`}
              >
                <Icon size={19} strokeWidth={2.3} />
              </div>

              <div className="min-w-0">
                <p className="text-sm font-bold">
                  {action.label}
                </p>

                <p
                  className={`mt-1 text-xs ${
                    action.featured
                      ? "text-neutral-300"
                      : "text-neutral-500"
                  }`}
                >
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

