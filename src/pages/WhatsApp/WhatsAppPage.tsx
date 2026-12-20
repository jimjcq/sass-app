

import { useState } from "react";
import {
  LoaderCircle,
  AlertCircle,
  Copy,
  Check,
  Link2,
} from "lucide-react";

import { useAuth } from "../../providers/useAuth";
import { useWhatsAppConnection } from "./hooks/useWhatsAppConnection";

import WhatsAppConnectionRequired from "./components/WhatsAppConnectionRequired";
import WhatsAppConnectionDetails from "./components/WhatsAppConnectionDetails";

export default function WhatsAppPage() {
  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState<"slug" | "url" | null>(null);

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

  const webhookUrl = tenant?.slug
    ? `https://api.sassjs.shop/webhooks/whatsapp/${encodeURIComponent(tenant.slug)}/webhook`
    : "";

  const handleCopy = async (value: string, type: "slug" | "url") => {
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
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-600 dark:bg-green-950">
            <Link2 size={20} />
          </div>

          <div>
            <h2 className="font-semibold text-neutral-900 dark:text-white">
              Identificación del webhook
            </h2>

            <p className="text-sm text-neutral-500">
              Datos de identificación de tu empresa en Agenda.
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
                className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-neutral-600 transition hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-40 dark:text-neutral-300 dark:hover:bg-neutral-700"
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

          {/* URL del webhook */}
          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-wide text-neutral-500">
              URL del webhook
            </label>

            <div className="flex flex-col gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-3 dark:border-neutral-700 dark:bg-neutral-800 sm:flex-row sm:items-center sm:justify-between">
              <span className="break-all font-mono text-xs leading-relaxed text-neutral-700 dark:text-neutral-300">
                {webhookUrl || "Esperando información de la empresa..."}
              </span>

              <button
                type="button"
                disabled={!webhookUrl}
                onClick={() => void handleCopy(webhookUrl, "url")}
                className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-neutral-900"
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

          <p className="text-xs leading-relaxed text-neutral-500">
            Esta dirección identifica a tu empresa y será utilizada para
            configurar las notificaciones de WhatsApp de Meta.
          </p>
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
    </div>
  );
}

