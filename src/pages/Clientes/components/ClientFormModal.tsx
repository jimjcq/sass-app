

import { useState } from "react";
import type { FormEvent } from "react";
import { Search, LoaderCircle, ChevronDown } from "lucide-react";

import type { Client, ClientFormData } from "../../../services/clients.service";

import {
  lookupDni,
  getDniFullName,
} from "../../../services/peruapi.service";

interface Props {
  open: boolean;
  editing: Client | null;
  form: ClientFormData;
  setForm: (form: ClientFormData) => void;
  saving: boolean;
  error: string;
  onClose: () => void;
  onSubmit: (event: FormEvent) => void;
}

const months = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

const inputClass =
  "w-full min-w-0 rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm text-neutral-900 outline-none transition-all duration-200 placeholder:text-neutral-400 hover:border-neutral-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

const labelClass =
  "block min-w-0 space-y-1.5 text-sm font-medium text-neutral-700";

export default function ClientFormModal({
  open,
  editing,
  form,
  setForm,
  saving,
  error,
  onClose,
  onSubmit,
}: Props) {
  const [searchingDni, setSearchingDni] = useState(false);
  const [reniecMessage, setReniecMessage] = useState("");
  const [reniecError, setReniecError] = useState(false);
  const [showWhatsAppIds, setShowWhatsAppIds] = useState(false);

  if (!open) return null;

  const update = (
    field: keyof ClientFormData,
    value: string | number | null
  ) => {
    setForm({ ...form, [field]: value });
  };

  const username = form.username ?? "";
  const dni = String(form.dni ?? "");
  const waId = form.waId ?? "";
  const bsuid = form.bsuid ?? "";

  async function handleDniLookup() {
    if (!/^\d{8}$/.test(dni) || searchingDni || saving) return;

    setSearchingDni(true);
    setReniecMessage("");
    setReniecError(false);

    try {
      const response = await lookupDni(dni);
      const fullName = getDniFullName(response);

      if (!fullName) {
        throw new Error("RENIEC no devolvió nombres.");
      }

      setForm({
        ...form,
        name: fullName,
      });

      setReniecMessage("Nombres obtenidos correctamente.");
    } catch (err) {
      setReniecError(true);

      setReniecMessage(
        err instanceof Error
          ? err.message
          : "No se pudo consultar RENIEC."
      );
    } finally {
      setSearchingDni(false);
    }
  }

  return (
    <div
      className="
        fixed inset-0 z-50
        flex items-end justify-center
        overflow-hidden bg-neutral-950/50
        p-0 backdrop-blur-sm
        sm:items-center sm:p-5
      "
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !saving && !searchingDni) {
          onClose();
        }
      }}
    >
      <form
        onSubmit={onSubmit}
        className="
          flex h-[94dvh] w-full min-w-0 max-w-xl
          flex-col overflow-hidden
          rounded-t-3xl border border-neutral-200
          bg-white shadow-2xl shadow-black/10
          sm:h-auto sm:max-h-[92dvh] sm:rounded-2xl
        "
      >
        {/* Encabezado */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-neutral-100 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold tracking-tight text-neutral-900">
              {editing ? "Editar cliente" : "Nuevo cliente"}
            </h2>

            <p className="mt-0.5 text-xs text-neutral-500">
              {editing
                ? "Actualiza la información de tu cliente."
                : "Registra los datos de tu nuevo cliente."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving || searchingDni}
            aria-label="Cerrar"
            className="
              flex h-9 w-9 shrink-0 items-center justify-center
              rounded-full text-xl text-neutral-400
              transition-colors hover:bg-neutral-100
              hover:text-neutral-900 disabled:opacity-50
            "
          >
            ×
          </button>
        </div>

        {/* Contenido */}
        <div
          className="
            min-h-0 min-w-0 flex-1 space-y-5
            overflow-y-auto overflow-x-hidden
            overscroll-contain px-5 py-5 sm:px-6
          "
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          {/* Nombre */}
          <label className={labelClass}>
            Nombre <span className="text-red-500">*</span>

            <input
              required
              minLength={2}
              maxLength={120}
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="Nombre completo"
              className={inputClass}
            />
          </label>

          {/* Datos personales */}
          <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
            {/* DNI y RENIEC */}
            <label className={labelClass}>
              DNI

              <div className="flex min-w-0 gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={8}
                  value={dni}
                  onChange={(e) => {
                    update("dni", e.target.value.replace(/\D/g, ""));
                    setReniecMessage("");
                    setReniecError(false);
                  }}
                  placeholder="Número de DNI"
                  className={`${inputClass} flex-1`}
                />

                <button
                  type="button"
                  disabled={
                    !/^\d{8}$/.test(dni) ||
                    searchingDni ||
                    saving
                  }
                  onClick={handleDniLookup}
                  className="
                    flex shrink-0 items-center justify-center gap-1.5
                    rounded-xl bg-neutral-900 px-3
                    text-xs font-semibold text-white
                    transition-colors hover:bg-neutral-800
                    disabled:cursor-not-allowed disabled:opacity-40
                  "
                >
                  {searchingDni ? (
                    <LoaderCircle
                      size={15}
                      className="animate-spin"
                    />
                  ) : (
                    <Search size={15} />
                  )}

                  RENIEC
                </button>
              </div>

              {reniecMessage && (
                <span
                  className={`block text-xs font-normal ${
                    reniecError
                      ? "text-red-600"
                      : "text-emerald-600"
                  }`}
                >
                  {reniecMessage}
                </span>
              )}
            </label>

            {/* Teléfono */}
            <label className={labelClass}>
              Teléfono

              <input
                type="tel"
                inputMode="tel"
                value={form.phone ?? ""}
                onChange={(e) => update("phone", e.target.value)}
                placeholder="999 999 999"
                className={inputClass}
              />
            </label>
          </div>

          {/* Username */}
          <label className={labelClass}>
            Usuario de WhatsApp

            <div
              className="
                flex min-w-0 overflow-hidden rounded-xl
                border border-neutral-200 bg-white
                transition-all duration-200
                hover:border-neutral-300
                focus-within:border-blue-500
                focus-within:ring-4 focus-within:ring-blue-500/10
              "
            >
              <span
                className="
                  flex shrink-0 items-center border-r
                  border-neutral-200 bg-neutral-50
                  px-4 text-sm font-semibold text-neutral-500
                "
              >
                @
              </span>

              <input
                value={username}
                onChange={(e) =>
                  update("username", e.target.value.replace(/^@/, ""))
                }
                maxLength={100}
                placeholder="usuario"
                className="
                  min-w-0 flex-1 bg-transparent
                  px-3.5 py-3 text-sm text-neutral-900
                  outline-none placeholder:text-neutral-400
                "
              />
            </div>

            <span className="block text-xs font-normal text-neutral-400">
              Opcional. Ingresa el nombre de usuario sin el símbolo @.
            </span>
          </label>

          {/* Identificadores de WhatsApp - Desplegable */}
          <div className="overflow-hidden rounded-xl border border-neutral-200">
            <button
              type="button"
              onClick={() => setShowWhatsAppIds((prev) => !prev)}
              aria-expanded={showWhatsAppIds}
              className="
                flex w-full items-center justify-between gap-3
                px-4 py-3.5 text-left
                transition-colors hover:bg-neutral-50
              "
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-neutral-800">
                    Identificadores de WhatsApp
                  </span>

                  {(waId || bsuid) && (
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  )}
                </div>

                <p className="mt-0.5 text-xs font-normal text-neutral-400">
                  WhatsApp ID y BSUID
                </p>
              </div>

              <ChevronDown
                size={18}
                className={`shrink-0 text-neutral-500 transition-transform duration-200 ${
                  showWhatsAppIds ? "rotate-180" : ""
                }`}
              />
            </button>

            {showWhatsAppIds && (
              <div className="space-y-4 border-t border-neutral-100 bg-neutral-50/50 p-4">
                <label className={labelClass}>
                  WhatsApp ID

                  <input
                    value={waId}
                    onChange={(e) => update("waId", e.target.value)}
                    placeholder="WhatsApp ID"
                    className={inputClass}
                  />
                </label>

                <label className={labelClass}>
                  BSUID

                  <input
                    value={bsuid}
                    onChange={(e) => update("bsuid", e.target.value)}
                    placeholder="BSUID"
                    className={inputClass}
                  />
                </label>

                <p className="text-xs font-normal text-neutral-400">
                  Estos identificadores se pueden completar automáticamente
                  mediante la sincronización con WhatsApp.
                </p>
              </div>
            )}
          </div>

          {/* Cumpleaños */}
          <div className="min-w-0">
            <p className="mb-2.5 text-sm font-medium text-neutral-700">
              Fecha de cumpleaños

              <span className="ml-1 font-normal text-neutral-400">
                (Opcional)
              </span>
            </p>

            <div className="grid min-w-0 grid-cols-2 gap-3">
              <label className={labelClass}>
                Día

                <input
                  type="number"
                  min={1}
                  max={31}
                  value={form.birthdayDay ?? ""}
                  onChange={(e) =>
                    update(
                      "birthdayDay",
                      e.target.value ? Number(e.target.value) : null
                    )
                  }
                  placeholder="Día"
                  className={inputClass}
                />
              </label>

              <label className={labelClass}>
                Mes

                <select
                  value={form.birthdayMonth ?? ""}
                  onChange={(e) =>
                    update(
                      "birthdayMonth",
                      e.target.value ? Number(e.target.value) : null
                    )
                  }
                  className={`${inputClass} cursor-pointer`}
                >
                  <option value="">Seleccionar</option>

                  {months.map((month, index) => (
                    <option key={month} value={index + 1}>
                      {month}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="flex min-w-0 items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-100 text-xs font-bold text-red-600">
                !
              </span>

              <p className="min-w-0 break-words text-sm text-red-700">
                {error}
              </p>
            </div>
          )}
        </div>

        {/* Acciones */}
        <div
          className="
            flex shrink-0 flex-col-reverse gap-2
            border-t border-neutral-100 bg-neutral-50/70
            px-5 py-4 pb-[max(env(safe-area-inset-bottom),16px)]
            sm:flex-row sm:justify-end sm:px-6
          "
        >
          <button
            type="button"
            onClick={onClose}
            disabled={saving || searchingDni}
            className="
              rounded-xl border border-neutral-200 bg-white
              px-5 py-3 text-sm font-medium text-neutral-700
              transition-all hover:border-neutral-300
              hover:bg-neutral-100 disabled:opacity-50
            "
          >
            Cancelar
          </button>

          <button
            type="submit"
            disabled={saving || searchingDni}
            className="
              flex items-center justify-center gap-2
              rounded-xl bg-neutral-900 px-5 py-3
              text-sm font-semibold text-white shadow-sm
              transition-all hover:bg-neutral-800
              active:scale-[0.98]
              disabled:cursor-not-allowed disabled:opacity-50
            "
          >
            {saving && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            )}

            {saving
              ? "Guardando..."
              : editing
                ? "Guardar cambios"
                : "Registrar cliente"}
          </button>
        </div>
      </form>
    </div>
  );
}

