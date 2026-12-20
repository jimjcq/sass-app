

import { useCallback, useEffect, useState } from "react";

import {
  getWhatsAppWebhookConfig,
  type WhatsAppWebhookConfig,
} from "../../../services/whatsapp-connection.service";

export function useWhatsAppWebhookConfig() {
  const [config, setConfig] =
    useState<WhatsAppWebhookConfig | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await getWhatsAppWebhookConfig();
      setConfig(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo cargar la configuración del webhook."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return {
    config,
    loading,
    error,
    refresh,
  };
}
