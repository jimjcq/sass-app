

import type { FormEvent } from "react";
import type { Client, ClientFormData } from "../../../services/clients.service";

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
  "w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm text-neutral-900 outline-none transition-all duration-200 placeholder:text-neutral-400 hover:border-neutral-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

const labelClass = "block space-y-1.5 text-sm font-medium text-neutral-700";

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
  if (!open) return null;

  const update = (
    field: keyof ClientFormData,
    value: string | number | null
  ) => {
    setForm({ ...form, [field]: value });
  };

  const username = form.username ?? "";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/50 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <form
        onSubmit={onSubmit}
        className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl shadow-black/10"
      >
        {/* Encabezado */}
        <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4 sm:px-6">
          <div>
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
            disabled={saving}
            aria-label="Cerrar"
            className="flex h-9 w-9 items-center justify-center rounded-full text-xl text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-900 disabled:opacity-50"
          >
            ×
          </button>
        </div>

        {/* Contenido */}
        <div className="space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className={labelClass}>
              DNI
              <input
                value={form.dni ?? ""}
                onChange={(e) => update("dni", e.target.value)}
                placeholder="Número de DNI"
                className={inputClass}
              />
            </label>

            <label className={labelClass}>
              Teléfono
              <input
                type="tel"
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
            <div className="flex overflow-hidden rounded-xl border border-neutral-200 bg-white transition-all duration-200 hover:border-neutral-300 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10">
              <span className="flex items-center border-r border-neutral-200 bg-neutral-50 px-4 text-sm font-semibold text-neutral-500">
                @
              </span>
              <input
                value={username}
                onChange={(e) =>
                  update("username", e.target.value.replace(/^@/, ""))
                }
                maxLength={100}
                placeholder="usuario"
                className="min-w-0 flex-1 px-3.5 py-3 text-sm text-neutral-900 outline-none placeholder:text-neutral-400"
              />
            </div>
            <span className="block text-xs font-normal text-neutral-400">
              Opcional. Ingresa el nombre de usuario sin el símbolo @.
            </span>
          </label>

          {/* Cumpleaños */}
          <div>
            <p className="mb-2.5 text-sm font-medium text-neutral-700">
              Fecha de cumpleaños
              <span className="ml-1 font-normal text-neutral-400">
                (Opcional)
              </span>
            </p>

            <div className="grid grid-cols-2 gap-3">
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
            <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-100 text-xs font-bold text-red-600">
                !
              </span>
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}
        </div>

        {/* Acciones */}
        <div className="flex flex-col-reverse gap-2 border-t border-neutral-100 bg-neutral-50/70 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-xl border border-neutral-200 bg-white px-5 py-2.5 text-sm font-medium text-neutral-700 transition-all hover:border-neutral-300 hover:bg-neutral-100 disabled:opacity-50"
          >
            Cancelar
          </button>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-xl bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-neutral-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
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

