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

export default function ClientFormModal({
  open, editing, form, setForm, saving, error, onClose, onSubmit,
}: Props) {
  if (!open) return null;

  const update = (field: keyof ClientFormData, value: string | number | null) => {
    setForm({ ...form, [field]: value });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <form onSubmit={onSubmit} className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl bg-white p-5 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{editing ? "Editar cliente" : "Nuevo cliente"}</h2>
          <button type="button" onClick={onClose} className="text-neutral-500">✕</button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-sm sm:col-span-2">
            Nombre *
            <input required minLength={2} maxLength={120} value={form.name}
              onChange={(e) => update("name", e.target.value)}
              className="w-full rounded-xl border border-neutral-200 p-3" />
          </label>

          <label className="space-y-1 text-sm">
            DNI
            <input value={form.dni ?? ""} onChange={(e) => update("dni", e.target.value)}
              className="w-full rounded-xl border border-neutral-200 p-3" />
          </label>

          <label className="space-y-1 text-sm">
            Teléfono
            <input value={form.phone ?? ""} onChange={(e) => update("phone", e.target.value)}
              className="w-full rounded-xl border border-neutral-200 p-3" />
          </label>
<label className="space-y-1 text-sm sm:col-span-2">
  Usuario de WhatsApp
  <div className="flex items-center rounded-xl border border-neutral-200">
    <span className="border-r border-neutral-200 px-3 text-neutral-500">@</span>
    <input
      value={form.username ?? ""}
      onChange={(e) => update("username", e.target.value.replace(/^@/, ""))}
      maxLength={100}
      placeholder="usuario"
      className="w-full rounded-r-xl p-3 outline-none"
    />
  </div>
</label>
          <label className="space-y-1 text-sm">
            Día de cumpleaños
            <input type="number" min={1} max={31} value={form.birthdayDay ?? ""}
              onChange={(e) => update("birthdayDay", e.target.value ? Number(e.target.value) : null)}
              className="w-full rounded-xl border border-neutral-200 p-3" />
          </label>

          <label className="space-y-1 text-sm">
            Mes de cumpleaños
            <select value={form.birthdayMonth ?? ""}
              onChange={(e) => update("birthdayMonth", e.target.value ? Number(e.target.value) : null)}
              className="w-full rounded-xl border border-neutral-200 bg-white p-3">
              <option value="">Seleccionar</option>
              {["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"].map((month, index) => (
                <option key={month} value={index + 1}>{month}</option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-sm sm:col-span-2">
            WhatsApp ID
            <input value={form.waId ?? ""} onChange={(e) => update("waId", e.target.value)}
              className="w-full rounded-xl border border-neutral-200 p-3" />
          </label>

          <label className="space-y-1 text-sm sm:col-span-2">
            BSUID
            <input value={form.bsuid ?? ""} onChange={(e) => update("bsuid", e.target.value)}
              className="w-full rounded-xl border border-neutral-200 p-3" />
          </label>
        </div>

        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-xl border px-4 py-2.5 text-sm">Cancelar</button>
          <button disabled={saving} className="rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50">
            {saving ? "Guardando..." : editing ? "Guardar cambios" : "Registrar cliente"}
          </button>
        </div>
      </form>
    </div>
  );
}
