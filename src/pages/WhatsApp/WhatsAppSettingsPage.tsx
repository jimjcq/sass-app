

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Copy,
  Check,
  Link2,
  ShieldCheck,
  RefreshCw,
  AlertCircle,
  Info,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "../../providers/useAuth";
import { useWhatsAppConnection } from "./hooks/useWhatsAppConnection";
import { useWhatsAppWebhookConfig } from "./hooks/useWhatsAppWebhookConfig";

import WhatsAppConnectionRequired from "./components/WhatsAppConnectionRequired";
import WhatsAppConnectionDetails from "./components/WhatsAppConnectionDetails";

type CopyType = "slug" | "url" | "token";

export default function WhatsAppSettingsPage() {
  const navigate = useNavigate();
  const { tenant } = useAuth();

  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState<CopyType | null>(null);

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
    config,
    loading: webhookLoading,
    error: webhookError,
    refresh: refreshWebhook,
  } = useWhatsAppWebhookConfig();

  const webhookUrl =
    config?.callbackUrl ??
    (tenant?.slug
      ? `https://api.sassjs.shop/webhooks/whatsapp/${encodeURIComponent(tenant.slug)}/webhook`
      : "");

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
    const confirmed = window.confirm(
      "¿Estás seguro de que deseas desconectar WhatsApp?"
    );

    if (!confirmed) return;

    await disconnect();
    setEditing(false);
  };

  const copyButton = (
    value: string,
    type: CopyType,
    label: string
  ) => (
    <button
      type="button"
      disabled={!value}
      onClick={() => void handleCopy(value, type)}
      className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-medium text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-40"
    >
      {copied === type ? (
        <>
          <Check size={15} className="text-green-600" />
          Copiado
        </>
      ) : (
        <>
          <Copy size={15} />
          {label}
        </>
      )}
    </button>
  );

  return (
    <div className="min-h-screen bg-neutral-50 p-4 md:p-8">
      <div className="mx-auto max-w-5xl space-y-6">

        <div>
          <button
            type="button"
            onClick={() => navigate("/whatsapp")}
            className="mb-5 inline-flex items-center gap-2 text-sm text-neutral-500 transition hover:text-neutral-900"
          >
            <ArrowLeft size={17} />
            Volver a WhatsApp
          </button>

          <div className="flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-neutral-900 text-white">
              <Link2 size={23} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-neutral-900">
                Configuración de WhatsApp
              </h1>
              <p className="mt-1 text-sm text-neutral-500">
                Administra tu conexión con Meta y la configuración del webhook.
              </p>
            </div>
          </div>
        </div>

        {/* CONEXIÓN */}
        <section className="space-y-4">
          <div>
            <h2 className="font-semibold text-neutral-900">
              Cuenta de WhatsApp Business
            </h2>
            <p className="mt-1 text-sm text-neutral-500">
              Credenciales y estado de tu conexión.
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center rounded-2xl border border-neutral-200 bg-white p-12">
              <LoaderCircle className="animate-spin text-neutral-400" size={25} />
            </div>
          ) : error && !connection ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
              <div className="flex items-start gap-3">
                <AlertCircle className="shrink-0 text-red-500" size={20} />
                <div>
                  <p className="text-sm font-medium text-red-800">
                    No se pudo cargar la conexión.
                  </p>
                  <p className="mt-1 text-sm text-red-700">{error}</p>
                  <button
                    type="button"
                    onClick={() => void refresh()}
                    className="mt-3 text-sm font-semibold text-red-800 underline"
                  >
                    Intentar nuevamente
                  </button>
                </div>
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
        </section>

        {/* WEBHOOK */}
        <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
          <div className="flex items-center gap-3 border-b border-neutral-100 p-5">
            <div className="flex size-10 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700">
              <ShieldCheck size={20} />
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="font-semibold text-neutral-900">
                Configuración del webhook
              </h2>
              <p className="mt-1 text-sm text-neutral-500">
                Datos necesarios para conectar Meta con Agenda.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void refreshWebhook()}
              disabled={webhookLoading}
              className="rounded-lg p-2 text-neutral-500 transition hover:bg-neutral-100 disabled:opacity-40"
              title="Actualizar webhook"
            >
              <RefreshCw
                size={17}
                className={webhookLoading ? "animate-spin" : ""}
              />
            </button>
          </div>

          <div className="space-y-5 p-5">

            {/* SLUG */}
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-neutral-500">
                Identificador de empresa
              </label>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-3">
                <span className="truncate font-mono text-sm text-neutral-800">
                  {config?.slug ?? tenant?.slug ?? "No disponible"}
                </span>

                {copyButton(
                  config?.slug ?? tenant?.slug ?? "",
                  "slug",
                  "Copiar"
                )}
              </div>
            </div>

            {/* CALLBACK URL */}
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-neutral-500">
                Callback URL
              </label>

              <div className="flex flex-col gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-3 sm:flex-row sm:items-center sm:justify-between">
                <span className="break-all font-mono text-xs leading-relaxed text-neutral-700">
                  {webhookUrl || "Esperando información..."}
                </span>

                {copyButton(webhookUrl, "url", "Copiar URL")}
              </div>
            </div>

            {/* VERIFY TOKEN */}
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-neutral-500">
                Verify Token
              </label>

              <div className="flex flex-col gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-3 sm:flex-row sm:items-center sm:justify-between">
                <span className="break-all font-mono text-xs leading-relaxed text-neutral-700">
                  {webhookLoading
                    ? "Cargando token..."
                    : config?.verifyToken ?? "Token no disponible"}
                </span>

                {copyButton(
                  config?.verifyToken ?? "",
                  "token",
                  "Copiar token"
                )}
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50 p-3">
              <Info size={17} className="mt-0.5 shrink-0 text-blue-600" />
              <p className="text-xs leading-relaxed text-blue-800">
                El Verify Token se genera automáticamente para tu empresa.
                Se mantiene mientras no cambien el secreto de seguridad
                del servidor ni el identificador de la empresa.
              </p>
            </div>

            {webhookError && (
              <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3">
                <AlertCircle size={18} className="shrink-0 text-red-500" />
                <div>
                  <p className="text-sm text-red-700">{webhookError}</p>
                  <button
                    type="button"
                    onClick={() => void refreshWebhook()}
                    className="mt-2 text-xs font-semibold text-red-700 underline"
                  >
                    Intentar nuevamente
                  </button>
                </div>
              </div>
            )}

            {!webhookLoading && !webhookError && config && (
              <div className="flex items-center gap-2 text-xs font-medium text-green-700">
                <ShieldCheck size={16} />
                Configuración generada correctamente
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
