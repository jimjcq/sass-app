

import { useCallback, useEffect, useMemo, useState } from "react";
import { getAppointments } from "../../../services/appointments.service";
import type { DashboardData } from "../types/dashboard.types";
import { getTodayRange, isTodayInLima } from "../utils/dashboard.utils";

export function useDashboard(): DashboardData {
  const [appointments, setAppointments] = useState<
    Awaited<ReturnType<typeof getAppointments>>["appointments"]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadVersion, setReloadVersion] = useState(0);

  const refresh = useCallback(() => {
    setReloadVersion((current) => current + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const range = getTodayRange();

        const result = await getAppointments({
          from: range.from.toISOString(),
          to: range.to.toISOString(),
          limit: 200,
        });

        if (!cancelled) {
          setAppointments(result.appointments);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "No se pudieron cargar las citas."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [reloadVersion]);

  const stats = useMemo(() => {
    const total = appointments.length;

    return {
      total,
      completed: appointments.filter(
        (item) => item.status === "COMPLETED"
      ).length,
      scheduled: appointments.filter(
        (item) => item.status === "SCHEDULED"
      ).length,
      cancelled: appointments.filter(
        (item) => item.status === "CANCELLED"
      ).length,
      declined: appointments.filter(
        (item) => item.status === "DECLINED"
      ).length,
    };
  }, [appointments]);

  const upcomingAppointments = useMemo(() => {
    const now = Date.now();

    return appointments
      .filter(
        (item) =>
          item.status === "SCHEDULED" &&
          new Date(item.scheduledAt).getTime() >= now
      )
      .sort(
        (a, b) =>
          new Date(a.scheduledAt).getTime() -
          new Date(b.scheduledAt).getTime()
      )
      .slice(0, 5);
  }, [appointments]);

  const popularServices = useMemo(() => {
    const counts = new Map<string, number>();

    appointments.forEach((appointment) => {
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
  }, [appointments]);

  // Defensa adicional: el rango del backend ya está limitado al día,
  // pero mantenemos la validación local de fecha.
  const todayAppointments = useMemo(
    () => appointments.filter((item) => isTodayInLima(item.scheduledAt)),
    [appointments]
  );

  return {
    appointments: todayAppointments,
    upcomingAppointments: upcomingAppointments.filter((item) =>
      isTodayInLima(item.scheduledAt)
    ),
    stats: {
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
      declined: todayAppointments.filter(
        (item) => item.status === "DECLINED"
      ).length,
    },
    popularServices,
    loading,
    error,
    refresh,
  };
}
