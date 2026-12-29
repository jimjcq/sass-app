

import { useNavigate } from "react-router-dom";
import {
  MessageCircle,
  Settings,
  ChevronRight,
  LoaderCircle,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

import { useWhatsAppConnection } from "./hooks/useWhatsAppConnection";
import WhatsAppContactsList from "./components/WhatsAppContactsList";

export default function WhatsAppPage() {
  const navigate = useNavigate();

  const { connection, loading, error, refresh } =
    useWhatsAppConnection();

  const status = connection?.status;

  const statusLabel =
    status === "CONNECTED"
      ? "Conectado"
      : status === "EXPIRED"
        ? "Token vencido"
        : status === "ERROR"
          ? "Error de conexión"
          : status === "DISCONNECTED"
            ? "Desconectado"
            : "Sin configurar";

  const statusClass =
    status === "CONNECTED"
      ? "bg-green-50 text-green-700"
      : status === "EXPIRED"
        ? "bg-amber-50 text-amber-700"
        : status === "ERROR"
          ? "bg-red-50 text-red-700"
          : "bg-neutral-100 text-neutral-600";

  return (
    <div className="space-y-6 p-4 md:p-8">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">
          WhatsApp
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Administra tus contactos y comunicación por WhatsApp.
        </p>
      </div>

      {/* RESUMEN DE CONEXIÓN */}
      <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
        {loading ? (
          <div className="flex items-center gap-3 py-3">
            <LoaderCircle size={22} className="animate-spin text-neutral-400" />
            <span className="text-sm text-neutral-500">
              Consultando conexión...
            </span>
          </div>
        ) : error && !connection ? (
          <div className="flex items-start gap-3">
            <AlertCircle size={21} className="shrink-0 text-red-500" />
            <div className="flex-1">
              <p className="text-sm font-medium text-neutral-900">
                No se pudo cargar WhatsApp.
              </p>
              <p className="mt-1 text-sm text-neutral-500">{error}</p>
              <button
                type="button"
                onClick={() => void refresh()}
                className="mt-3 text-sm font-semibold text-neutral-900 underline"
              >
                Intentar nuevamente
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600">
                <MessageCircle size={25} />
              </div>

              <div className="min-w-0">
                <h2 className="font-semibold text-neutral-900">
                  {connection?.verifiedName || "WhatsApp Business"}
                </h2>

                <p className="mt-1 truncate text-sm text-neutral-500">
                  {connection?.phoneNumber || "Todavía no hay un número configurado"}
                </p>

                <span className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass}`}>
                  {statusLabel}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate("/whatsapp/configuracion")}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-neutral-200 px-4 py-3 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50"
            >
              <Settings size={17} />
              Configuración
              <ChevronRight size={16} />
            </button>
          </div>
        )}

        {connection && status !== "CONNECTED" && (
          <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
            <ShieldCheck size={17} className="mt-0.5 shrink-0" />
            La conexión no figura como activa. Revisa las credenciales
            desde Configuración.
          </div>
        )}
      </section>

      {/* CONTACTOS */}
      {connection && (
        <WhatsAppContactsList />
      )}
    </div>
  );
}

