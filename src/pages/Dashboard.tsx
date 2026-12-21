

import { useNavigate } from "react-router-dom";
import {
  PlusCircle,
  ReceiptText,
  CalendarDays,
  Users,
  Wallet,
  Clock,
  ArrowRight,
} from "lucide-react";
import { motion } from "motion/react";

const ease = [0.22, 1, 0.36, 1] as const;

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.04,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 10,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.38,
      ease,
    },
  },
};

export default function Dashboard() {
  const navigate = useNavigate();

  const stats = [
    {
      label: "Citas de hoy",
      value: "12",
      icon: CalendarDays,
    },
    {
      label: "Clientas",
      value: "8",
      icon: Users,
    },
    {
      label: "Ingresos",
      value: "S/ 1,250",
      icon: Wallet,
    },
    {
      label: "Pendientes",
      value: "3",
      icon: Clock,
    },
  ];

  return (
    <div className="min-h-screen bg-neutral-50 px-5 py-6 md:px-8 md:py-8">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="mx-auto max-w-7xl"
      >
        {/* ENCABEZADO */}
        <motion.header variants={itemVariants}>
          <p className="text-sm font-medium text-neutral-500">
            Panel principal
          </p>

          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-neutral-900">
            Buenos días 👋
          </h1>

          <p className="mt-1.5 text-sm text-neutral-500">
            Bienvenido a Agenda.
          </p>
        </motion.header>

        {/* ACCIONES */}
        <motion.section
          variants={itemVariants}
          className="mt-8"
        >
          <h2 className="mb-4 text-base font-semibold text-neutral-900">
            Acciones rápidas
          </h2>

          <div className="grid gap-3 sm:grid-cols-2">
            {/* CREAR VENTA */}
            <motion.button
              variants={itemVariants}
              whileTap={{ scale: 0.985 }}
              onClick={() => navigate("/ventas/nueva")}
              className="group flex min-h-36 items-center justify-between rounded-2xl bg-neutral-900 p-5 text-left text-white shadow-sm transition-colors duration-200 hover:bg-neutral-800"
            >
              <div>
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
                  <PlusCircle size={21} />
                </div>

                <h3 className="text-base font-semibold">
                  Crear venta
                </h3>

                <p className="mt-1 text-sm text-neutral-400">
                  Registrar servicios y generar una boleta.
                </p>
              </div>

              <ArrowRight
                size={20}
                className="shrink-0 text-neutral-400 transition-transform duration-200 group-hover:translate-x-1"
              />
            </motion.button>

            {/* HISTORIAL */}
            <motion.button
              variants={itemVariants}
              whileTap={{ scale: 0.985 }}
              onClick={() => navigate("/ventas")}
              className="group flex min-h-36 items-center justify-between rounded-2xl border border-neutral-200 bg-white p-5 text-left transition-colors duration-200 hover:border-neutral-300 hover:bg-neutral-50"
            >
              <div>
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700">
                  <ReceiptText size={21} />
                </div>

                <h3 className="text-base font-semibold text-neutral-900">
                  Historial de ventas
                </h3>

                <p className="mt-1 text-sm text-neutral-500">
                  Consultar boletas y ventas registradas.
                </p>
              </div>

              <ArrowRight
                size={20}
                className="shrink-0 text-neutral-400 transition-transform duration-200 group-hover:translate-x-1"
              />
            </motion.button>
          </div>
        </motion.section>

        {/* INDICADORES */}
        <motion.section
          variants={itemVariants}
          className="mt-8"
        >
          <h2 className="mb-4 text-base font-semibold text-neutral-900">
            Resumen general
          </h2>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {stats.map(({ label, value, icon: Icon }) => (
              <motion.div
                key={label}
                variants={itemVariants}
                whileTap={{ scale: 0.99 }}
                className="rounded-2xl border border-neutral-200/80 bg-white p-4 transition-colors duration-200 hover:border-neutral-300"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-medium text-neutral-500 sm:text-sm">
                    {label}
                  </p>

                  <Icon
                    size={18}
                    strokeWidth={1.8}
                    className="shrink-0 text-neutral-400"
                  />
                </div>

                <p className="mt-3 text-2xl font-semibold tracking-tight text-neutral-900">
                  {value}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.section>
      </motion.div>
    </div>
  );
}

