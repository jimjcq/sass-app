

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
    <div className="min-h-screen bg-neutral-50 p-5 md:p-8">
      <div className="mx-auto max-w-7xl">

        {/* ENCABEZADO */}
        <div>
          <p className="text-sm text-neutral-500">
            Panel principal
          </p>

          <h1 className="mt-1 text-2xl font-bold text-neutral-900">
            Buenos días 👋
          </h1>

          <p className="mt-2 text-sm text-neutral-500">
            Bienvenido a Agenda.
          </p>
        </div>

        {/* ACCIONES RÁPIDAS */}
        <section className="mt-8">
          <h2 className="mb-4 text-lg font-semibold text-neutral-900">
            Acciones rápidas
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">

            {/* CREAR VENTA */}
            <button
              onClick={() => navigate("/ventas/nueva")}
              className="group flex items-center justify-between rounded-2xl bg-neutral-900 p-5 text-left text-white transition hover:bg-neutral-800"
            >
              <div>
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
                  <PlusCircle size={23} />
                </div>

                <h3 className="text-lg font-semibold">
                  Crear venta
                </h3>

                <p className="mt-1 text-sm text-neutral-300">
                  Registrar servicios y generar una boleta.
                </p>
              </div>

              <ArrowRight
                size={22}
                className="transition group-hover:translate-x-1"
              />
            </button>

            {/* HISTORIAL */}
            <button
              onClick={() => navigate("/ventas")}
              className="group flex items-center justify-between rounded-2xl border border-neutral-200 bg-white p-5 text-left transition hover:border-neutral-400 hover:shadow-sm"
            >
              <div>
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-100 text-neutral-800">
                  <ReceiptText size={23} />
                </div>

                <h3 className="text-lg font-semibold text-neutral-900">
                  Historial de ventas
                </h3>

                <p className="mt-1 text-sm text-neutral-500">
                  Consultar boletas y ventas registradas.
                </p>
              </div>

              <ArrowRight
                size={22}
                className="text-neutral-400 transition group-hover:translate-x-1"
              />
            </button>

          </div>
        </section>

        {/* INDICADORES */}
        <section className="mt-8">
          <h2 className="mb-4 text-lg font-semibold text-neutral-900">
            Resumen general
          </h2>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {stats.map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="rounded-2xl border border-neutral-200 bg-white p-4"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-neutral-500">
                    {label}
                  </p>

                  <Icon size={19} className="text-neutral-400" />
                </div>

                <p className="mt-3 text-2xl font-bold text-neutral-900">
                  {value}
                </p>
              </div>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
}

