

import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  Clock3,
  Users,
  Wallet,
  ReceiptText,
  ArrowRight,
  RefreshCw,
  UserPlus,
  TrendingUp,
} from "lucide-react";
import { motion } from "motion/react";
import {
  getAppointments,
  type Appointment,
} from "../services/appointments.service.ts";

const TIME_ZONE = "America/Lima";
const ease = [0.22, 1, 0.36, 1] as const;

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease },
  },
};

function getLimaDateParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  return {
    year: Number(parts.find((p) => p.type === "year")?.value),
    month: Number(parts.find((p) => p.type === "month")?.value),
    day: Number(parts.find((p) => p.type === "day")?.value),
  };
}

function getTodayRange() {
  const { year, month, day } = getLimaDateParts(new Date());

  return {
    from: new Date(Date.UTC(year, month - 1, day, 5)),
    to: new Date(Date.UTC(year, month - 1, day + 1, 5)),
  };
}

const dateFormatter = new Intl.DateTimeFormat("es-PE", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: TIME_ZONE,
});

const timeFormatter = new Intl.DateTimeFormat("es-PE", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: TIME_ZONE,
});

const statusLabels = {
  SCHEDULED: "Programada",
  COMPLETED: "Completada",
  CANCELLED: "Cancelada",
  DECLINED: "Rechazada",
};

export default function Dashboard() {
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadVersion, setReloadVersion] = useState(0);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const range = getTodayRange();

      const result = await getAppointments({
        from: range.from.toISOString(),
        to: range.to.toISOString(),
        limit: 200,
      });

      setAppointments(result.appointments);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo cargar el Dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard, reloadVersion]);

  const todayAppointments = useMemo(
    () =>
      appointments
        .filter((appointment) => {
          const { year, month, day } = getLimaDateParts(
            new Date(appointment.scheduledAt)
          );
          const today = getLimaDateParts(new Date());

          return (
            year === today.year &&
            month === today.month &&
            day === today.day
          );
        })
        .sort(
          (a, b) =>
            new Date(a.scheduledAt).getTime() -
            new Date(b.scheduledAt).getTime()
        ),
    [appointments]
  );

  const stats = useMemo(() => {
    return {
      total: todayAppointments.length,
      completed: todayAppointments.filter(
        (item) => item.status === "COMPLETED"
      ).length,
      scheduled: todayAppointments.filter(
        (item) => item.status === "SCHEDULED"
      ).length,
      cancelled: todayAppointments.filter(
        (item) => item.status === "CANCELLED"
      ).length,
    };
  }, [todayAppointments]);

  const upcomingAppointments = useMemo(() => {
    const now = Date.now();

    return todayAppointments
      .filter(
        (item) =>
          item.status === "SCHEDULED" &&
          new Date(item.scheduledAt).getTime() >= now
      )
      .slice(0, 5);
  }, [todayAppointments]);

  const popularServices = useMemo(() => {
    const counts = new Map<string, number>();

    todayAppointments.forEach((appointment) => {
      appointment.services.forEach(({ service }) => {
        counts.set(
          service.name,
          (counts.get(service.name) ?? 0) + 1
        );
      });
    });

    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 4);
  }, [todayAppointments]);

  const quickActions = [
    {
      label: "Nueva cita",
      description: "Agendar una clienta",
      icon: CalendarPlus,
      onClick: () => navigate("/agenda"),
    },
    {
      label: "Nuevo cliente",
      description: "Registrar una clienta",
      icon: UserPlus,
      onClick: () => navigate("/clientes"),
    },
    {
      label: "Registrar adelanto",
      description: "Gestionar adelantos",
      icon: Wallet,
      onClick: () => navigate("/clientes"),
    },
    {
      label: "Crear venta",
      description: "Registrar una venta",
      icon: ReceiptText,
      onClick: () => navigate("/ventas/nueva"),
    },
  ];

  const todayLabel = dateFormatter.format(new Date());

  return (
    <main className="min-h-screen bg-neutral-50 px-4 pb-28 pt-5 md:p-8">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="mx-auto max-w-7xl space-y-7"
      >
        <motion.header variants={itemVariants}>
          <p className="text-sm font-medium capitalize text-neutral-500">
            {todayLabel}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-neutral-900">
            Buenos días 👋
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            Este es el resumen de tu jornada.
          </p>
        </motion.header>

        {error && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <span>{error}</span>
            <button
              onClick={() => setReloadVersion((v) => v + 1)}
              className="shrink-0 font-medium"
            >
              Reintentar
            </button>
          </div>
        )}

        <motion.section variants={itemVariants}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold text-neutral-900">
              Acciones rápidas
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {quickActions.map((action) => {
              const Icon = action.icon;

              return (
                <motion.button
                  key={action.label}
                  whileTap={{ scale: 0.98 }}
                  onClick={action.onClick}
                  className="flex min-h-24 items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-3 text-left transition-colors hover:border-neutral-300 hover:bg-neutral-50 sm:p-4"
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
        </motion.section>

        <motion.section variants={itemVariants}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold text-neutral-900">
              Resumen de hoy
            </h2>
            <button
              onClick={() => setReloadVersion((v) => v + 1)}
              disabled={loading}
              className="rounded-lg p-2 text-neutral-400 transition hover:bg-neutral-100"
              aria-label="Actualizar Dashboard"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              {
                label: "Citas de hoy",
                value: stats.total,
                icon: CalendarDays,
              },
              {
                label: "Atendidas",
                value: stats.completed,
                icon: CheckCircle2,
              },
              {
                label: "Por atender",
                value: stats.scheduled,
                icon: Clock3,
              },
              {
                label: "Canceladas",
                value: stats.cancelled,
                icon: Users,
              },
            ].map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-neutral-200 bg-white p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-neutral-500">
                      {stat.label}
                    </p>
                    <Icon
                      size={18}
                      className="shrink-0 text-neutral-400"
                    />
                  </div>
                  <p className="mt-3 text-2xl font-semibold tracking-tight text-neutral-900">
                    {loading ? "—" : stat.value}
                  </p>
                </div>
              );
            })}
          </div>
        </motion.section>

        <div className="grid gap-6 lg:grid-cols-5">
          <motion.section
            variants={itemVariants}
            className="lg:col-span-3"
          >
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-neutral-900">
                  Próximas citas
                </h2>
                <p className="mt-1 text-xs text-neutral-500">
                  Las siguientes atenciones de hoy
                </p>
              </div>
              <button
                onClick={() => navigate("/agenda")}
                className="flex items-center gap-1 text-xs font-semibold text-neutral-600 hover:text-neutral-900"
              >
                Ver agenda <ArrowRight size={14} />
              </button>
            </div>

            <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
              {loading ? (
                <div className="p-8 text-center text-sm text-neutral-400">
                  Cargando citas...
                </div>
              ) : upcomingAppointments.length === 0 ? (
                <div className="p-8 text-center">
                  <CalendarDays className="mx-auto mb-2 text-neutral-300" size={26} />
                  <p className="text-sm font-medium text-neutral-700">
                    No tienes próximas citas
                  </p>
                  <p className="mt-1 text-xs text-neutral-400">
                    Las nuevas reservas aparecerán aquí.
                  </p>
                </div>
              ) : (
                upcomingAppointments.map((appointment) => (
                  <div
                    key={appointment.id}
                    className="flex items-start gap-3 border-b border-neutral-100 p-4 last:border-0"
                  >
                    <div className="min-w-14 rounded-xl bg-neutral-100 px-2 py-2 text-center">
                      <p className="text-sm font-semibold text-neutral-900">
                        {timeFormatter.format(
                          new Date(appointment.scheduledAt)
                        )}
                      </p>
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-neutral-900">
                        {appointment.client.name}
                      </p>
                      <p className="mt-1 text-xs text-neutral-500">
                        {appointment.services
                          .map((item) => item.service.name)
                          .join(", ")}
                      </p>
                    </div>

                    <span className="shrink-0 rounded-full bg-blue-50 px-2 py-1 text-[10px] font-medium text-blue-700">
                      {statusLabels[appointment.status]}
                    </span>
                  </div>
                ))
              )}
            </div>
          </motion.section>

          <motion.section
            variants={itemVariants}
            className="lg:col-span-2"
          >
            <div className="mb-3">
              <h2 className="font-semibold text-neutral-900">
                Servicios más solicitados
              </h2>
              <p className="mt-1 text-xs text-neutral-500">
                Según las citas registradas hoy
              </p>
            </div>

            <div className="rounded-2xl border border-neutral-200 bg-white p-4">
              {loading ? (
                <p className="py-6 text-center text-sm text-neutral-400">
                  Cargando...
                </p>
              ) : popularServices.length === 0 ? (
                <p className="py-6 text-center text-sm text-neutral-400">
                  Todavía no hay servicios registrados hoy.
                </p>
              ) : (
                <div className="space-y-4">
                  {popularServices.map((service, index) => {
                    const maxCount = popularServices[0].count;
                    const percentage =
                      (service.count / maxCount) * 100;

                    return (
                      <div key={service.name}>
                        <div className="mb-2 flex items-center justify-between gap-3">
                          <p className="truncate text-sm font-medium text-neutral-700">
                            {service.name}
                          </p>
                          <span className="shrink-0 text-xs font-semibold text-neutral-500">
                            {service.count}
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-neutral-100">
                          <div
                            className="h-full rounded-full bg-neutral-800 transition-all"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.section>
        </div>

        <motion.section variants={itemVariants}>
          <div className="mb-3">
            <h2 className="font-semibold text-neutral-900">
              Resumen económico
            </h2>
            <p className="mt-1 text-xs text-neutral-500">
              Los importes se habilitarán al conectar las estadísticas de ventas.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { label: "Ventas realizadas", icon: ReceiptText },
              { label: "Dinero recibido", icon: Wallet },
              { label: "Saldo pendiente", icon: TrendingUp },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="rounded-2xl border border-dashed border-neutral-300 bg-white p-4"
                >
                  <div className="flex items-center gap-2 text-neutral-400">
                    <Icon size={17} />
                    <p className="text-xs font-medium">{item.label}</p>
                  </div>
                  <p className="mt-3 text-xl font-semibold text-neutral-300">
                    Por integrar
                  </p>
                </div>
              );
            })}
          </div>
        </motion.section>
      </motion.div>
    </main>
  );
}

