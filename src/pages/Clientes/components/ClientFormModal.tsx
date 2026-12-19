

import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import {
  lookupClients,
  type Client,
  type ClientFormData,
  type ClientLookupResult,
  type WhatsAppContactMatch,
} from "../../../services/clients.service";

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
  open,
  editing,
  form,
  setForm,
  saving,
  error,
  onClose,
  onSubmit,
}: Props) {
  const [step, setStep] = useState<"SEARCH" | "FORM">("SEARCH");
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<ClientLookupResult | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");

  // Al abrir: edición directa o búsqueda para un cliente nuevo.
  useEffect(() => {
    if (!open) return;

    setStep(editing ? "FORM" : "SEARCH");
    setSearch("");
    setResults(null);
    setSearchError("");
  }, [open, editing]);

  // Búsqueda con debounce y cancelación lógica de solicitudes anteriores.
  useEffect(() => {
    if (!open || editing || step !== "SEARCH") return;

    const term = search.trim();

    if (term.length < 3) {
      setResults(null);
      setSearching(false);
      setSearchError("");
      return;
    }

    let active = true;

    const timer = setTimeout(async () => {
      setSearching(true);
      setSearchError("");

      try {
        const result = await lookupClients(term);

        if (active) {
          setResults(result);
        }
      } catch (err) {
        if (active) {
          setSearchError(
            err instanceof Error
              ? err.message
              : "No se pudo realizar la búsqueda."
          );
          setResults(null);
        }
      } finally {
        if (active) setSearching(false);
      }
    }, 350);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, open, editing, step]);

  if (!open) return null;

  const update = (
    field: keyof ClientFormData,
    value: string | number | null
  ) => {
    setForm({ ...form, [field]: value });
  };

  const startManualRegistration = () => {
    setForm({
      name: "",
      dni: "",
      phone: "",
      birthdayDay: null,
      birthdayMonth: null,
      waId: "",
      bsuid: "",
    });

    setStep("FORM");
  };

  const selectWhatsAppContact = (contact: WhatsAppContactMatch) => {
    setForm({
      name: contact.name ?? "",
      dni: "",
      phone: contact.phone ?? "",
      birthdayDay: null,
      birthdayMonth: null,
      waId: contact.waId ?? "",
      bsuid: contact.bsuid ?? "",
    });

    setStep("FORM");
  };

  const months = [
    "Enero", "Febrero", "Marzo", "Abril",
    "Mayo", "Junio", "Julio", "Agosto",
    "Septiembre", "Octubre", "Noviembre", "Diciembre",
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 [height:100dvh]">
      <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-xl">

        {/* ENCABEZADO */}
        <div className="flex items-center justify-between border-b border-neutral-100 p-5">
          <div>
            <h2 className="text-lg font-semibold">
              {editing
                ? "Editar cliente"
                : step === "SEARCH"
                  ? "Nuevo cliente"
                  : "Registrar cliente"}
            </h2>

            <p className="mt-1 text-sm text-neutral-500">
              {editing
                ? "Actualiza los datos del cliente."
                : step === "SEARCH"
                  ? "Primero comprueba si ya existe."
                  : "Completa los datos de la persona."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100"
          >
            ✕
          </button>
        </div>

        {/* PASO 1: BUSCADOR */}
        {!editing && step === "SEARCH" && (
          <div className="space-y-4 p-5">

            <div>
              <label className="mb-2 block text-sm font-medium">
                Buscar persona
              </label>

              <input
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Nombre, teléfono, DNI, WAID o BSUID..."
                className="w-full rounded-xl border border-neutral-200 p-3 text-base outline-none focus:border-neutral-500"
              />

              <p className="mt-2 text-xs text-neutral-400">
                Escribe al menos 3 caracteres para buscar.
              </p>
            </div>

            {searching && (
              <div className="py-4 text-center text-sm text-neutral-500">
                Buscando...
              </div>
            )}

            {searchError && (
              <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                {searchError}
              </div>
            )}

            {/* CLIENTES EXISTENTES */}
            {results && results.clients.length > 0 && (
              <div className="space-y-3">
                <p className="text-sm font-semibold">
                  Clientes registrados
                </p>

                {results.clients.map((client) => (
                  <div
                    key={client.id}
                    className="rounded-xl border border-neutral-200 p-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-medium">
                          {client.name}
                        </p>
                        <p className="text-sm text-neutral-500">
                          {client.phone || "Sin teléfono"}
                        </p>
                        {client.dni && (
                          <p className="text-xs text-neutral-400">
                            DNI: {client.dni}
                          </p>
                        )}
                      </div>

                      <span className="shrink-0 rounded-lg bg-green-50 px-2 py-1 text-xs font-medium text-green-700">
                        Ya registrado
                      </span>
                    </div>
                  </div>
                ))}

                <p className="text-xs text-neutral-500">
                  Esta persona ya existe. Puedes buscar otro registro
                  o abrir su ficha desde el listado de clientes.
                </p>
              </div>
            )}

            {/* CONTACTOS WHATSAPP */}
            {results && results.whatsappContacts.length > 0 && (
              <div className="space-y-3">
                <p className="text-sm font-semibold">
                  Encontrados en WhatsApp
                </p>

                {results.whatsappContacts.map((contact) => (
                  <div
                    key={contact.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200 p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">
                        {contact.name || "Contacto sin nombre"}
                      </p>

                      <p className="text-sm text-neutral-500">
                        {contact.phone || "Sin teléfono"}
                      </p>

                      {contact.waId && (
                        <p className="truncate text-xs text-neutral-400">
                          WAID: {contact.waId}
                        </p>
                      )}

                      {contact.bsuid && (
                        <p className="truncate text-xs text-neutral-400">
                          BSUID: {contact.bsuid}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => selectWhatsAppContact(contact)}
                      className="shrink-0 rounded-lg bg-neutral-900 px-3 py-2 text-xs font-medium text-white"
                    >
                      Registrar
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* SIN RESULTADOS */}
            {results &&
              results.type === "NOT_FOUND" &&
              !searching && (
                <div className="rounded-xl bg-neutral-50 p-4 text-center">
                  <p className="font-medium text-neutral-700">
                    No encontramos coincidencias.
                  </p>
                  <p className="mt-1 text-sm text-neutral-500">
                    Puedes registrar esta persona manualmente.
                  </p>
                </div>
              )}

            <div className="border-t border-neutral-100 pt-4">
              <button
                type="button"
                onClick={startManualRegistration}
                className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm font-medium hover:bg-neutral-50"
              >
                + Crear cliente manualmente
              </button>
            </div>
          </div>
        )}

        {/* PASO 2: FORMULARIO */}
        {step === "FORM" && (
          <form onSubmit={onSubmit} className="max-h-[75dvh] space-y-4 overflow-y-auto p-5">

            {!editing && (
              <button
                type="button"
                onClick={() => setStep("SEARCH")}
                className="text-sm text-neutral-500 underline"
              >
                ← Volver a la búsqueda
              </button>
            )}

            <div className="grid gap-3 sm:grid-cols-2">

              <label className="space-y-1 text-sm sm:col-span-2">
                Nombre *
                <input
                  required
                  minLength={2}
                  maxLength={120}
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 p-3 text-base"
                />
              </label>

              <label className="space-y-1 text-sm">
                DNI
                <input
                  value={form.dni ?? ""}
                  onChange={(e) => update("dni", e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 p-3 text-base"
                />
              </label>

              <label className="space-y-1 text-sm">
                Teléfono
                <input
                  value={form.phone ?? ""}
                  onChange={(e) => update("phone", e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 p-3 text-base"
                />
              </label>

              <label className="space-y-1 text-sm">
                Día de cumpleaños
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
                  className="w-full rounded-xl border border-neutral-200 p-3 text-base"
                />
              </label>

              <label className="space-y-1 text-sm">
                Mes de cumpleaños
                <select
                  value={form.birthdayMonth ?? ""}
                  onChange={(e) =>
                    update(
                      "birthdayMonth",
                      e.target.value ? Number(e.target.value) : null
                    )
                  }
                  className="w-full rounded-xl border border-neutral-200 bg-white p-3 text-base"
                >
                  <option value="">Seleccionar</option>
                  {months.map((month, index) => (
                    <option key={month} value={index + 1}>
                      {month}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 text-sm sm:col-span-2">
                WhatsApp ID
                <input
                  value={form.waId ?? ""}
                  onChange={(e) => update("waId", e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 p-3 text-base"
                />
              </label>

              <label className="space-y-1 text-sm sm:col-span-2">
                BSUID
                <input
                  value={form.bsuid ?? ""}
                  onChange={(e) => update("bsuid", e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 p-3 text-base"
                />
              </label>
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-2 border-t border-neutral-100 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border px-4 py-2.5 text-sm"
              >
                Cancelar
              </button>

              <button
                disabled={saving}
                className="rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
              >
                {saving
                  ? "Guardando..."
                  : editing
                    ? "Guardar cambios"
                    : "Registrar cliente"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

