

import { useCallback, useEffect, useState } from "react";

import { getDailyDashboard } from "../../../services/dashboard.service";

import type {
  DashboardData,
} from "../types/dashboard.types";

import type {
  DashboardDailyResponse,
} from "../../../services/dashboard.service";

const emptyData: DashboardDailyResponse = {
  date: "",

  appointments: {
    stats: {
      total: 0,
      completed: 0,
      scheduled: 0,
      cancelled: 0,
      declined: 0,
    },
    upcoming: [],
  },

  popularServices: [],

  advances: {
    accountsWithBalance: 0,
    availableBalance: 0,
  },

  economics: {
    salesTotal: 0,
    salesCount: 0,
    receivedToday: 0,
    receivedFromPayments: 0,
    receivedFromDeposits: 0,
    pendingBalance: 0,
  },
};

export function useDashboard(): DashboardData {
  const [data, setData] =
    useState<DashboardDailyResponse>(emptyData);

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
        const result = await getDailyDashboard();

        if (!cancelled) {
          setData(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "No se pudo cargar el Dashboard."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [reloadVersion]);

  return {
    appointments: data.appointments.upcoming,
    upcomingAppointments: data.appointments.upcoming,
    stats: data.appointments.stats,
    popularServices: data.popularServices,

    economics: data.economics,

    availableAdvanceBalance: data.advances.availableBalance,
    accountsWithAdvanceBalance: data.advances.accountsWithBalance,

    date: data.date,
    loading,
    error,
    refresh,
  };
}

