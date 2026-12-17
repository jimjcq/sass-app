

import { useCallback, useEffect, useState } from "react";

import {
  getWhatsAppConnection,
  createWhatsAppConnection,
  updateWhatsAppConnection,
  disconnectWhatsAppConnection,
  type WhatsAppConnection,
  type WhatsAppConnectionFormData,
} from "../../../services/whatsapp-connection.service";

export function useWhatsAppConnection() {
  const [connection, setConnection] =
    useState<WhatsAppConnection | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async (initial = false) => {
    try {
      if (initial) setLoading(true);

      setError(null);

      const result = await getWhatsAppConnection();
      setConnection(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo consultar WhatsApp."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const saveConnection = useCallback(
    async (data: WhatsAppConnectionFormData) => {
      try {
        setSaving(true);
        setError(null);

        if (connection) {
          const updateData = {
            ...data,
            accessToken: data.accessToken.trim() || undefined,
          };

          await updateWhatsAppConnection(updateData);
        } else {
          await createWhatsAppConnection(data);
        }

        await refresh();
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "No se pudo guardar la conexión.";

        setError(message);
        throw err;
      } finally {
        setSaving(false);
      }
    },
    [connection, refresh]
  );

  const disconnect = useCallback(async () => {
    try {
      setDisconnecting(true);
      setError(null);

      await disconnectWhatsAppConnection();
      await refresh();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "No se pudo desconectar WhatsApp.";

      setError(message);
      throw err;
    } finally {
      setDisconnecting(false);
    }
  }, [refresh]);

  useEffect(() => {
    void refresh(true);
  }, [refresh]);

  return {
    connection,
    loading,
    saving,
    disconnecting,
    error,
    refresh,
    saveConnection,
    disconnect,
    isConnected: connection?.status === "CONNECTED",
  };
}

