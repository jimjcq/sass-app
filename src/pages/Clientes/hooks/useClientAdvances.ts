import { useCallback, useEffect, useRef, useState } from "react";

import {
  getClientAdvances,
  createClientAdvanceDeposit,
  type ClientAdvanceAccount,
} from "../../../services/advances.service";

import {
  getPaymentMethods,
  type PaymentMethod,
} from "../../../services/payment-methods.service";

export function useClientAdvances(clientId: string | null) {
  const [account, setAccount] = useState<ClientAdvanceAccount | null>(null);
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [loadedClientId, setLoadedClientId] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const requestId = useRef(0);

  const load = useCallback(async () => {
    if (!clientId) return;

    const currentRequest = ++requestId.current;

    setLoading(true);
    setError("");

    try {
      const [accountData, paymentMethods] = await Promise.all([
        getClientAdvances(clientId),
        getPaymentMethods(),
      ]);

      // Evita que una petición anterior sobrescriba datos recientes.
      if (currentRequest !== requestId.current) return;

      setAccount(accountData);
      setMethods(paymentMethods.filter((method) => method.isActive));
      setLoadedClientId(clientId);
    } catch (err) {
      if (currentRequest !== requestId.current) return;

      setAccount(null);
      setMethods([]);
      setLoadedClientId(clientId);

      setError(
        err instanceof Error
          ? err.message
          : "No se pudo cargar la cuenta.",
      );
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
      }
    }
  }, [clientId]);

useEffect(() => {
  if (!clientId) return;

  let active = true;

  const timer = window.setTimeout(() => {
    if (active) {
      void load();
    }
  }, 0);

  return () => {
    active = false;
    window.clearTimeout(timer);
    requestId.current++;
  };
}, [clientId, load]);

  const deposit = async (data: {
    paymentMethodId: number;
    amount: number;
    description?: string;
  }) => {
    if (!clientId) return false;

    setSaving(true);
    setError("");

    try {
      await createClientAdvanceDeposit(clientId, data);

      await load();

      return true;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo registrar el adelanto.",
      );

      return false;
    } finally {
      setSaving(false);
    }
  };

  const isCurrentClient = loadedClientId === clientId;

  return {
    account: isCurrentClient ? account : null,
    methods: isCurrentClient ? methods : [],
    loading,
    saving,
    error,
    deposit,
    reload: load,
  };
}
