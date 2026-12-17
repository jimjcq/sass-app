

import {
  MessageCircle,
  ShieldCheck,
  Pencil,
  Unplug,
  LoaderCircle,
  Building2,
  Phone,
  Hash,
  CalendarDays,
  AlertCircle,
} from "lucide-react";

import type { WhatsAppConnection } from "../../../services/whatsapp-connection.service";

interface Props {
  connection: WhatsAppConnection;
  onEdit: () => void;
  onDisconnect: () => Promise<void>;
  disconnecting: boolean;
  error: string | null;
}

function getStatus(status: WhatsAppConnection["status"]) {
  switch (status) {
    case "CONNECTED":
      return {
        label: "Conectado",
        className: "bg-green-50 text-green-700",
        dotClass: "bg-green-500",
      };

    case "EXPIRED":
      return {
        label: "Token vencido",
        className: "bg-amber-50 text-amber-700",
        dotClass: "bg-amber-500",
      };

    case "ERROR":
      return {
        label: "Error de conexión",
        className: "bg-red-50 text-red-700",
        dotClass: "bg-red-500",
      };

    default:
      return {
        label: "Desconectado",
        className: "bg-neutral-100 text-neutral-600",
        dotClass: "bg-neutral-400",
      };
  }
}

function formatDate(value: string | null) {
  if (!value) return "No disponible";

  return new Date(value).toLocaleString("es-PE", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function WhatsAppConnectionDetails({
  connection,
  onEdit,
  onDisconnect,
  disconnecting,
  error,
}: Props) {
  const status = getStatus(connection.status);

  const handleDisconnect = async () => {
    const confirmed = window.confirm(
      "¿Deseas desconectar esta cuenta de WhatsApp?"
    );

    if (!confirmed) return;

    await onDisconnect();
  };

  const detailClass =
    "rounded-xl border border-neutral-200 bg-white p-4";

  return (
    <main className="min-h-screen bg-neutral-50 p-4 md:p-8">
      <div className="mx-auto max-w-4xl space-y-6">

        {/* Encabezado */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-green-50">
              <MessageCircle size={25} className="text-green-600" />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-neutral-900">
                WhatsApp Business
              </h1>

              <p className="mt-1 text-sm text-neutral-500">
                Administración de tu conexión con Meta.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-neutral-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-neutral-800"
          >
            <Pencil size={17} />
            Editar credenciales
          </button>
        </div>

        {/* Estado de conexión */}
        <section className="rounded-2xl border border-neutral-200 bg-white p-5 md:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-xl bg-neutral-100">
                <ShieldCheck size={22} className="text-neutral-600" />
              </div>

              <div>
                <h2 className="font-semibold text-neutral-900">
                  Estado de la conexión
                </h2>

                <p className="mt-1 text-sm text-neutral-500">
                  Estado registrado en Agenda.
                </p>
              </div>
            </div>

            <span
              className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold ${status.className}`}
            >
              <span className={`size-2 rounded-full ${status.dotClass}`} />
              {status.label}
            </span>
          </div>

          {connection.status !== "CONNECTED" && (
            <div className="mt-5 flex gap-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
              <AlertCircle size={19} className="mt-0.5 shrink-0" />

              <p>
                Las credenciales están registradas, pero la conexión no
                figura como activa. Guardar las credenciales no garantiza
                que Meta haya validado la cuenta.
              </p>
            </div>
          )}
        </section>

        {/* Información de la cuenta */}
        <section className="space-y-4">
          <div>
            <h2 className="font-semibold text-neutral-900">
              Información de la cuenta
            </h2>

            <p className="mt-1 text-sm text-neutral-500">
              Datos asociados a tu cuenta de WhatsApp Business.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">

            <div className={detailClass}>
              <div className="flex items-center gap-2 text-neutral-400">
                <Phone size={17} />
                <span className="text-xs font-medium">
                  Número de WhatsApp
                </span>
              </div>

              <p className="mt-3 font-semibold text-neutral-900">
                {connection.phoneNumber}
              </p>
            </div>

            <div className={detailClass}>
              <div className="flex items-center gap-2 text-neutral-400">
                <Building2 size={17} />
                <span className="text-xs font-medium">
                  Nombre verificado
                </span>
              </div>

              <p className="mt-3 font-semibold text-neutral-900">
                {connection.verifiedName || "No especificado"}
              </p>
            </div>

            <div className={detailClass}>
              <div className="flex items-center gap-2 text-neutral-400">
                <Hash size={17} />
                <span className="text-xs font-medium">
                  WABA ID
                </span>
              </div>

              <p className="mt-3 break-all font-medium text-neutral-900">
                {connection.wabaId}
              </p>
            </div>

            <div className={detailClass}>
              <div className="flex items-center gap-2 text-neutral-400">
                <Hash size={17} />
                <span className="text-xs font-medium">
                  Phone Number ID
                </span>
              </div>

              <p className="mt-3 break-all font-medium text-neutral-900">
                {connection.phoneNumberId}
              </p>
            </div>

            <div className={detailClass}>
              <div className="flex items-center gap-2 text-neutral-400">
                <Building2 size={17} />
                <span className="text-xs font-medium">
                  Business ID
                </span>
              </div>

              <p className="mt-3 break-all font-medium text-neutral-900">
                {connection.businessId || "No especificado"}
              </p>
            </div>

            <div className={detailClass}>
              <div className="flex items-center gap-2 text-neutral-400">
                <Hash size={17} />
                <span className="text-xs font-medium">
                  App ID
                </span>
              </div>

              <p className="mt-3 break-all font-medium text-neutral-900">
                {connection.appId || "No especificado"}
              </p>
            </div>
          </div>
        </section>

        {/* Información técnica */}
        <section className="rounded-2xl border border-neutral-200 bg-white p-5 md:p-6">
          <h2 className="font-semibold text-neutral-900">
            Información técnica
          </h2>

          <div className="mt-5 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <span className="text-sm text-neutral-500">
                Fecha de registro
              </span>

              <span className="text-right text-sm font-medium text-neutral-800">
                {formatDate(connection.createdAt)}
              </span>
            </div>

            <div className="flex items-start justify-between gap-4">
              <span className="text-sm text-neutral-500">
                Última actualización
              </span>

              <span className="text-right text-sm font-medium text-neutral-800">
                {formatDate(connection.updatedAt)}
              </span>
            </div>

            <div className="flex items-start justify-between gap-4">
              <span className="text-sm text-neutral-500">
                Última actividad del webhook
              </span>

              <span className="text-right text-sm font-medium text-neutral-800">
                {formatDate(connection.lastWebhookAt)}
              </span>
            </div>

            <div className="flex items-start justify-between gap-4">
              <span className="text-sm text-neutral-500">
                Vencimiento del token
              </span>

              <span className="text-right text-sm font-medium text-neutral-800">
                {formatDate(connection.tokenExpiresAt)}
              </span>
            </div>
          </div>
        </section>

        {/* Error */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Acciones */}
        <section className="rounded-2xl border border-red-100 bg-white p-5 md:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold text-neutral-900">
                Desconectar WhatsApp
              </h2>

              <p className="mt-1 text-sm text-neutral-500">
                Desactiva la conexión de esta empresa con WhatsApp.
              </p>
            </div>

            <button
              type="button"
              onClick={handleDisconnect}
              disabled={disconnecting}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-5 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {disconnecting ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <Unplug size={17} />
              )}

              {disconnecting ? "Desconectando..." : "Desconectar"}
            </button>
          </div>
        </section>

        <div className="flex items-start gap-3 rounded-xl border border-neutral-200 bg-white p-4">
          <CalendarDays
            size={19}
            className="mt-0.5 shrink-0 text-neutral-400"
          />

          <p className="text-xs leading-5 text-neutral-500">
            El token de acceso no se muestra en esta pantalla. Puedes
            reemplazarlo desde la opción de editar credenciales.
          </p>
        </div>

      </div>
    </main>
  );
}
