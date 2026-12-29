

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
    <section className="min-w-0">
      <h2 className="mb-3 text-sm font-semibold text-neutral-900 sm:text-base">
        Acciones rápidas
      </h2>

      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <motion.button
              key={action.label}
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={action.onClick}
              className={`
                flex min-h-[88px] min-w-0 items-center gap-2.5
                rounded-xl border p-3 text-left
                transition-colors duration-150
                sm:min-h-[100px] sm:gap-3 sm:rounded-2xl sm:p-4
                ${
                  action.featured
                    ? "border-neutral-900 bg-neutral-900 text-white shadow-sm hover:bg-neutral-800"
                    : "border-neutral-200 bg-white text-neutral-900 hover:border-neutral-300 hover:bg-neutral-50"
                }
              `}
            >
              <div
                className={`
                  flex size-9 shrink-0 items-center justify-center
                  rounded-xl sm:size-10
                  ${
                    action.featured
                      ? "bg-white/15 text-white"
                      : "bg-neutral-100 text-neutral-700"
                  }
                `}
              >
                <Icon size={18} strokeWidth={2.2} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold sm:text-sm">
                  {action.label}
                </p>

                <p
                  className={`
                    mt-1 text-[10px] leading-snug sm:text-xs
                    ${
                      action.featured
                        ? "text-neutral-300"
                        : "text-neutral-500"
                    }
                  `}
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

