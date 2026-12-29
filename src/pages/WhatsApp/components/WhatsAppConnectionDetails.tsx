

import {
  ShieldCheck,
  Pencil,
  Building2,
  Phone,
  Hash,
  CalendarDays,
  AlertCircle,
  Unplug,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import type { WhatsAppConnection } from "../../../services/whatsapp-connection.service";

interface Props {
  connection: WhatsAppConnection;
  onEdit: () => void;
  onDisconnect: () => Promise<void>;
  onVerify: () => Promise<void>;
  disconnecting: boolean;
  verifying: boolean;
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
    timeZone: "America/Lima",
  });
}

export default function WhatsAppConnectionDetails({
  connection,
  onEdit,
  onDisconnect,
  onVerify,
  disconnecting,
  verifying,
  error,
}: Props) {
  const status = getStatus(connection.status);

  const detailClass =
    "rounded-xl border border-neutral-200 bg-white p-4";

  return (
    <div className="space-y-5">

      {/* Estado de conexión */}
      <section className="rounded-2xl border border-neutral-200 bg-white p-5">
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
                Estado de las credenciales de WhatsApp Business.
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
              Tus credenciales ya están guardadas. Comprueba la conexión
              para verificar si Meta permite el acceso a tu cuenta.
              No necesitas registrar nuevamente tu token.
            </p>
          </div>
        )}

        {connection.status === "CONNECTED" && (
          <div className="mt-5 flex gap-3 rounded-xl bg-green-50 p-4 text-sm text-green-800">
            <ShieldCheck size={19} className="mt-0.5 shrink-0" />

            <p>
              Meta ha validado las credenciales y Agenda reconoce
              la conexión como activa.
            </p>
          </div>
        )}
      </section>

      {/* Información de cuenta */}
      <section className="space-y-4">
        <div>
          <h2 className="font-semibold text-neutral-900">
            Información de la cuenta
          </h2>

          <p className="mt-1 text-sm text-neutral-500">
            Datos asociados a WhatsApp Business.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">

          <div className={detailClass}>
            <div className="flex items-center gap-2 text-neutral-400">
              <Phone size={17} />
              <span className="text-xs font-medium">
                Número de WhatsApp
              </span>
            </div>

            <p className="mt-3 break-all font-semibold text-neutral-900">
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
              <span className="text-xs font-medium">WABA ID</span>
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
              <span className="text-xs font-medium">Business ID</span>
            </div>

            <p className="mt-3 break-all font-medium text-neutral-900">
              {connection.businessId || "No especificado"}
            </p>
          </div>

          <div className={detailClass}>
            <div className="flex items-center gap-2 text-neutral-400">
              <Hash size={17} />
              <span className="text-xs font-medium">App ID</span>
            </div>

            <p className="mt-3 break-all font-medium text-neutral-900">
              {connection.appId || "No especificado"}
            </p>
          </div>

        </div>
      </section>

      {/* Información técnica */}
      <section className="rounded-2xl border border-neutral-200 bg-white p-5">
        <h2 className="font-semibold text-neutral-900">
          Información técnica
        </h2>

        <div className="mt-5 space-y-4">
          {[
            ["Fecha de registro", connection.createdAt],
            ["Última actualización", connection.updatedAt],
            ["Última actividad del webhook", connection.lastWebhookAt],
            ["Vencimiento del token", connection.tokenExpiresAt],
          ].map(([label, value]) => (
            <div
              key={label}
              className="flex items-start justify-between gap-4"
            >
              <span className="text-sm text-neutral-500">
                {label}
              </span>

              <span className="text-right text-sm font-medium text-neutral-800">
                {formatDate(value)}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Error de comprobación */}
      {error && (
        <div className="flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Acciones de conexión */}
      <section className="rounded-2xl border border-neutral-200 bg-white p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

          <div>
            <h2 className="font-semibold text-neutral-900">
              Acciones de conexión
            </h2>

            <p className="mt-1 text-sm text-neutral-500">
              Comprueba el estado de tus credenciales directamente con Meta.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">

            {/* Comprobar conexión existente */}
            <button
              type="button"
              onClick={() => void onVerify()}
              disabled={verifying || disconnecting}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {verifying ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <RefreshCw size={17} />
              )}

              {verifying
                ? "Comprobando..."
                : "Comprobar conexión"}
            </button>

            {/* Editar credenciales: solo si es necesario */}
            <button
              type="button"
              onClick={onEdit}
              disabled={verifying || disconnecting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-50"
            >
              <Pencil size={17} />
              Actualizar credenciales
            </button>

            {/* Desconectar */}
            {connection.status === "CONNECTED" && (
              <button
                type="button"
                onClick={() => void onDisconnect()}
                disabled={disconnecting || verifying}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
              >
                {disconnecting ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <Unplug size={17} />
                )}

                {disconnecting
                  ? "Desconectando..."
                  : "Desconectar"}
              </button>
            )}

          </div>
        </div>
      </section>

      {/* Seguridad */}
      <div className="flex items-start gap-3 rounded-xl border border-neutral-200 bg-white p-4">
        <CalendarDays
          size={19}
          className="mt-0.5 shrink-0 text-neutral-400"
        />

        <p className="text-xs leading-5 text-neutral-500">
          Tu token de acceso permanece cifrado y almacenado de forma segura.
          Agenda lo utiliza internamente para comprobar la conexión con Meta.
          No necesitas volver a introducirlo para verificar el estado.
        </p>
      </div>

    </div>
  );
}

