

import { useState } from "react";
import {
  LoaderCircle,
  AlertCircle,
  Copy,
  Check,
  Link2,
  ShieldCheck,
  Info,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "../../providers/useAuth";
import { useWhatsAppConnection } from "./hooks/useWhatsAppConnection";
import { useWhatsAppWebhookConfig } from "./hooks/useWhatsAppWebhookConfig";
import WhatsAppContactsList from "./components/WhatsAppContactsList";
import WhatsAppConnectionRequired from "./components/WhatsAppConnectionRequired";
import WhatsAppConnectionDetails from "./components/WhatsAppConnectionDetails";

type CopyType = "slug" | "url" | "token";

export default function WhatsAppPage() {
  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState<CopyType | null>(null);

  const { tenant } = useAuth();

  const {
    connection,
    loading,
    saving,
    disconnecting,
    error,
    refresh,
    saveConnection,
    disconnect,
  } = useWhatsAppConnection();

  const {
    config: webhookConfig,
    loading: webhookLoading,
    error: webhookError,
    refresh: refreshWebhook,
  } = useWhatsAppWebhookConfig();

  const webhookUrl =
    webhookConfig?.callbackUrl ??
    (tenant?.slug
      ? `https://api.sassjs.shop/webhooks/whatsapp/${encodeURIComponent(tenant.slug)}/webhook`
      : "");

  const verifyToken = webhookConfig?.verifyToken ?? "";

  const handleCopy = async (value: string, type: CopyType) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(type);

      window.setTimeout(() => {
        setCopied((current) => current === type ? null : current);
      }, 2000);
    } catch {
      console.error("No se pudo copiar al portapapeles.");
    }
  };

  const handleSave = async (
    data: Parameters<typeof saveConnection>[0]
  ) => {
    await saveConnection(data);
    setEditing(false);
  };

  const handleDisconnect = async () => {
    await disconnect();
    setEditing(false);
  };

  return (
    <div className="space-y-6">

      {/* Identificación y webhook de la empresa */}
      <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-600 dark:bg-green-950">
            <Link2 size={20} />
          </div>

          <div>
            <h2 className="font-semibold text-neutral-900 dark:text-white">
              Identificación del webhook
            </h2>

            <p className="text-sm text-neutral-500">
              Configuración para conectar WhatsApp con Meta.
            </p>
          </div>
        </div>

        <div className="space-y-4">

          {/* Slug */}
          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-wide text-neutral-500">
              Identificador de empresa (Slug)
            </label>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 dark:border-neutral-700 dark:bg-neutral-800">
              <span className="truncate font-mono text-sm font-semibold text-neutral-900 dark:text-white">
                {tenant?.slug ?? "No disponible"}
              </span>

              <button
                type="button"
                disabled={!tenant?.slug}
                onClick={() => void handleCopy(tenant!.slug, "slug")}
                className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-neutral-600 transition hover:bg-neutral-200 disabled:opacity-40 dark:text-neutral-300 dark:hover:bg-neutral-700"
              >
                {copied === "slug" ? (
                  <>
                    <Check size={16} className="text-green-600" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy size={16} />
                    Copiar
                  </>
                )}
              </button>
            </div>
          </div>

          {/* URL */}
          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-wide text-neutral-500">
              URL de devolución de llamada
            </label>

            <div className="flex flex-col gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-3 dark:border-neutral-700 dark:bg-neutral-800 sm:flex-row sm:items-center sm:justify-between">
              <span className="break-all font-mono text-xs leading-relaxed text-neutral-700 dark:text-neutral-300">
                {webhookUrl || "Esperando información..."}
              </span>

              <button
                type="button"
                disabled={!webhookUrl}
                onClick={() => void handleCopy(webhookUrl, "url")}
                className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-700 disabled:opacity-40 dark:bg-white dark:text-neutral-900"
              >
                {copied === "url" ? (
                  <>
                    <Check size={16} />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy size={16} />
                    Copiar URL
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Verify Token */}
          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-wide text-neutral-500">
              Verify Token
            </label>

            <div className="flex flex-col gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-3 dark:border-neutral-700 dark:bg-neutral-800 sm:flex-row sm:items-center sm:justify-between">
              <span className="break-all font-mono text-xs leading-relaxed text-neutral-700 dark:text-neutral-300">
                {webhookLoading
                  ? "Generando configuración..."
                  : verifyToken || "Token no disponible"}
              </span>

              <button
                type="button"
                disabled={!verifyToken || webhookLoading}
                onClick={() => void handleCopy(verifyToken, "token")}
                className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-700 disabled:opacity-40 dark:bg-white dark:text-neutral-900"
              >
                {copied === "token" ? (
                  <>
                    <Check size={16} />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy size={16} />
                    Copiar token
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Información del token */}
          <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 dark:border-blue-900 dark:bg-blue-950/30">
            <div className="flex items-start gap-2">
              <Info size={17} className="mt-0.5 shrink-0 text-blue-600 dark:text-blue-400" />

              <p className="text-xs leading-relaxed text-blue-800 dark:text-blue-300">
                El Verify Token se genera automáticamente para tu empresa.
                Siempre será el mismo mientras no cambien el secreto de
                seguridad del servidor ni el identificador de tu empresa.
                Puedes volver a consultarlo y copiarlo cuando lo necesites.
                No necesitas guardarlo manualmente.
              </p>
            </div>
          </div>

          {/* Estado de configuración */}
          {webhookError && (
            <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3 dark:border-red-900 dark:bg-red-950/30">
              <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-500" />

              <div className="min-w-0 flex-1">
                <p className="text-sm text-red-700 dark:text-red-300">
                  {webhookError}
                </p>

                <button
                  type="button"
                  onClick={() => void refreshWebhook()}
                  className="mt-2 text-xs font-semibold text-red-700 underline dark:text-red-300"
                >
                  Intentar nuevamente
                </button>
              </div>
            </div>
          )}

          {!webhookLoading && !webhookError && webhookConfig && (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-medium text-green-700 dark:text-green-400">
                <ShieldCheck size={17} />
                Configuración generada correctamente
              </div>

              <button
                type="button"
                onClick={() => void refreshWebhook()}
                className="flex items-center gap-1.5 text-xs text-neutral-500 transition hover:text-neutral-900 dark:hover:text-white"
              >
                <RefreshCw size={13} />
                Actualizar
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Estado de conexión */}
      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <LoaderCircle
              size={30}
              className="animate-spin text-neutral-500"
            />

            <p className="text-sm text-neutral-500">
              Consultando conexión...
            </p>
          </div>
        </div>
      ) : error && !connection ? (
        <div className="flex min-h-[40vh] items-center justify-center p-6">
          <div className="max-w-md text-center">
            <AlertCircle
              size={34}
              className="mx-auto text-red-500"
            />

            <h2 className="mt-4 font-semibold text-neutral-900 dark:text-white">
              No se pudo cargar WhatsApp
            </h2>

            <p className="mt-2 text-sm text-neutral-500">
              {error}
            </p>

            <button
              onClick={() => void refresh()}
              className="mt-5 rounded-xl bg-neutral-900 px-5 py-2.5 text-sm text-white hover:bg-neutral-800"
            >
              Intentar nuevamente
            </button>
          </div>
        </div>
      ) : !connection || editing ? (
        <WhatsAppConnectionRequired
          connection={connection}
          onSave={handleSave}
          onCancel={connection ? () => setEditing(false) : undefined}
          saving={saving}
          error={error}
        />
      ) : (
        <WhatsAppConnectionDetails
          connection={connection}
          onEdit={() => setEditing(true)}
          onDisconnect={handleDisconnect}
          disconnecting={disconnecting}
          error={error}
        />
      )}

      {/* Lista de contactos recibidos por WhatsApp */}
      {connection && !editing && (
        <WhatsAppContactsList />
      )}

    </div>
  );
}

