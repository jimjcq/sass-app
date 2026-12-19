

import { useEffect, useState } from "react";
import {
  Search,
  UserRound,
  UserPlus,
  LoaderCircle,
  X,
} from "lucide-react";

import {
  lookupClients,
  createClient,
  type Client,
  type ClientFormData,
  type WhatsAppContactMatch,
} from "../../../../services/clients.service";

interface Props {
  open: boolean;
  onClose: () => void;
  onSelect: (client: Client) => void;
}

type RegistrationMode = "whatsapp" | "manual" | null;

const emptyForm: ClientFormData = {
  name: "",
  dni: "",
  phone: "",
  waId: "",
  bsuid: "",
  birthdayDay: null,
  birthdayMonth: null,
};

function isValidSearch(value: string): boolean {
  const term = value.trim();

  if (!term) return false;

  if (term.startsWith("@")) {
    return /^@[a-zA-Z0-9._-]+$/.test(term);
  }

  return /^\+?\d+$/.test(term);
}

function getIdentifierType(value: string): "phone" | "waId" | null {
  const term = value.trim();

  if (/^@[a-zA-Z0-9._-]+$/.test(term)) {
    return "waId";
  }

  if (/^\+?\d+$/.test(term)) {
    return "phone";
  }

  return null;
}

function resolveWhatsAppIdentifiers(contact: WhatsAppContactMatch) {
  let phone = "";
  let waId = "";

  const candidates = [contact.waId, contact.phone];

  for (const candidate of candidates) {
    const value = candidate?.trim();

    if (!value) continue;

    if (value.startsWith("@")) {
      waId = value;
    } else if (/^\+?[\d\s()-]+$/.test(value)) {
      phone = value;
    }
  }

  return {
    phone,
    waId,
    bsuid: contact.bsuid?.trim() || "",
  };
}

export default function AppointmentClientSelectorModal({
  open,
  onClose,
  onSelect,
}: Props) {
  const [search, setSearch] = useState("");

  const [clients, setClients] = useState<Client[]>([]);
  const [whatsappContacts, setWhatsappContacts] = useState<
    WhatsAppContactMatch[]
  >([]);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [registrationMode, setRegistrationMode] =
    useState<RegistrationMode>(null);

  const [contactForm, setContactForm] =
    useState<ClientFormData>(emptyForm);

  // Buscar únicamente por teléfono o WAID.
  useEffect(() => {
    if (!open) return;

    const term = search.trim();
    let cancelled = false;

    if (!term || !isValidSearch(term)) {
      setClients([]);
      setWhatsappContacts([]);
      setLoading(false);
      return;
    }

    const timeout = window.setTimeout(async () => {
      try {
        setLoading(true);
        setError(null);

        const result = await lookupClients(term);

        if (!cancelled) {
          setClients(result.clients);
          setWhatsappContacts(result.whatsappContacts);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "No se pudieron buscar los contactos."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [search, open]);

  // Limpiar al cerrar.
  useEffect(() => {
    if (!open) {
      setSearch("");
      setClients([]);
      setWhatsappContacts([]);
      setRegistrationMode(null);
      setContactForm(emptyForm);
      setError(null);
    }
  }, [open]);

  // Seleccionar un contacto encontrado en WhatsApp.
  function selectWhatsAppContact(contact: WhatsAppContactMatch) {
    const identifiers = resolveWhatsAppIdentifiers(contact);

    setContactForm({
      ...emptyForm,
      name: contact.name?.trim() || "",
      phone: identifiers.phone,
      waId: identifiers.waId,
      bsuid: identifiers.bsuid,
    });

    setRegistrationMode("whatsapp");
    setError(null);
  }

  // Iniciar registro con el identificador escrito en el buscador.
  function startManualRegistration() {
    const identifier = search.trim();
    const type = getIdentifierType(identifier);

    if (!type) {
      setError("Ingresa un teléfono o WAID válido para registrar.");
      return;
    }

    setContactForm({
      ...emptyForm,
      phone: type === "phone" ? identifier : "",
      waId: type === "waId" ? identifier : "",
    });

    setRegistrationMode("manual");
    setError(null);
  }

  // Actualizar el identificador y guardarlo en el campo correcto.
  function handleIdentifierChange(value: string) {
    const cleaned = value.replace(/[^a-zA-Z0-9@+._-]/g, "");
    const type = getIdentifierType(cleaned);

    setContactForm((current) => ({
      ...current,
      phone: type === "phone" ? cleaned : "",
      waId: type === "waId" ? cleaned : "",
    }));
  }

  // Registrar clienta.
  async function handleRegisterContact() {
    if (!registrationMode) return;

    const name = contactForm.name?.trim();

    if (!name) {
      setError("Ingresa el nombre de la clienta.");
      return;
    }

    const phone = contactForm.phone?.trim() || "";
    const waId = contactForm.waId?.trim() || "";
    const identifier = waId || phone;

    if (!identifier || !getIdentifierType(identifier)) {
      setError("Ingresa un teléfono o WAID válido.");
      return;
    }

    try {
      setSaving(true);
      setError(null);

      const data: ClientFormData = {
        name,
        phone: phone || undefined,
        waId: waId || undefined,
        bsuid: undefined,
        dni: undefined,
        birthdayDay: null,
        birthdayMonth: null,
      };

      const created = await createClient(data);

      onSelect(created);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo registrar la clienta."
      );
    } finally {
      setSaving(false);
    }
  }

  if (!open) return null;

  const currentIdentifier =
    contactForm.waId || contactForm.phone || "";

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Encabezado */}
        <header className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
          <div>
            <h2 className="text-lg font-bold text-neutral-900">
              Seleccionar clienta
            </h2>

            <p className="mt-1 text-sm text-neutral-500">
              Busca por teléfono o identificador de WhatsApp.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100"
            aria-label="Cerrar"
          >
            <X size={20} />
          </button>
        </header>

        <div className="overflow-y-auto p-5">
          {registrationMode ? (
            /* Formulario de registro */
            <div className="space-y-4">
              <div>
                <p className="font-semibold text-neutral-900">
                  {registrationMode === "whatsapp"
                    ? "Registrar contacto de WhatsApp"
                    : "Registrar nueva clienta"}
                </p>

                <p className="mt-1 text-xs text-neutral-500">
                  Completa el nombre y verifica el identificador.
                </p>
              </div>

              {/* Nombre */}
              <label className="block space-y-1 text-sm">
                Nombre
                <input
                  autoFocus
                  value={contactForm.name ?? ""}
                  onChange={(event) =>
                    setContactForm((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  placeholder="Nombre de la clienta"
                  className="w-full rounded-xl border border-neutral-200 p-3 text-base outline-none focus:border-neutral-400"
                />
              </label>

              {/* Teléfono o WAID */}
              <label className="block space-y-1 text-sm">
                Teléfono o WAID

                <input
                  value={currentIdentifier}
                  onChange={(event) =>
                    handleIdentifierChange(event.target.value)
                  }
                  placeholder="Ej. +51938104243 o @jimmy"
                  className="w-full rounded-xl border border-neutral-200 p-3 text-base outline-none focus:border-neutral-400"
                />

                <p className="text-xs text-neutral-500">
                  Si comienza con @ se guardará como WAID. Si contiene
                  números, se guardará como teléfono.
                </p>
              </label>

              {/* Tipo detectado */}
              {currentIdentifier && getIdentifierType(currentIdentifier) && (
                <div className="rounded-xl border border-blue-200 bg-blue-50 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                    Identificador detectado
                  </p>

                  <p className="mt-1 break-all text-sm font-semibold text-neutral-900">
                    {currentIdentifier}
                  </p>

                  <p className="mt-1 text-xs text-blue-700">
                    Tipo:{" "}
                    {getIdentifierType(currentIdentifier) === "waId"
                      ? "WAID"
                      : "Teléfono"}
                  </p>
                </div>
              )}

              {error && (
                <p className="text-sm text-red-600">{error}</p>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    setRegistrationMode(null);
                    setContactForm(emptyForm);
                    setError(null);
                  }}
                  className="flex-1 rounded-xl border border-neutral-200 px-3 py-3 text-sm font-medium text-neutral-700"
                >
                  Volver
                </button>

                <button
                  type="button"
                  disabled={
                    saving ||
                    !contactForm.name?.trim() ||
                    !getIdentifierType(currentIdentifier)
                  }
                  onClick={() => void handleRegisterContact()}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-neutral-900 px-3 py-3 text-sm font-medium text-white disabled:opacity-50"
                >
                  {saving ? "Registrando..." : "Registrar y seleccionar"}
                </button>
              </div>
            </div>
          ) : (
            /* Buscador */
            <>
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
                />

                <input
                  autoFocus
                  value={search}
                  onChange={(event) => {
                    const value = event.target.value;

                    // Solo permitir números, + y @.
                    setSearch(value.replace(/[^0-9+@]/g, ""));
                  }}
                  placeholder="Teléfono o WAID (@...)"
                  className="w-full rounded-xl border border-neutral-200 py-3 pl-10 pr-4 text-base outline-none focus:border-neutral-400"
                />
              </div>

              <div className="mt-3 max-h-64 overflow-y-auto rounded-xl border border-neutral-100">
                {loading ? (
                  <div className="flex items-center justify-center gap-2 p-5 text-sm text-neutral-400">
                    <LoaderCircle size={16} className="animate-spin" />
                    Buscando...
                  </div>
                ) : !search.trim() ? (
                  <p className="p-4 text-center text-sm text-neutral-500">
                    Ingresa un teléfono o WAID para comenzar.
                  </p>
                ) : !isValidSearch(search) ? (
                  <p className="p-4 text-center text-sm text-neutral-500">
                    Formato inválido. Ingresa un teléfono o WAID.
                  </p>
                ) : clients.length > 0 ? (
                  clients.map((client) => (
                    <button
                      key={client.id}
                      type="button"
                      onClick={() => onSelect(client)}
                      className="flex w-full items-center justify-between border-b border-neutral-100 px-4 py-3 text-left last:border-0 hover:bg-neutral-50"
                    >
                      <div>
                        <p className="text-sm font-medium text-neutral-900">
                          {client.name}
                        </p>

                        <p className="mt-0.5 break-all text-xs text-neutral-500">
                          {client.waId || client.phone || "Sin identificador"}
                        </p>
                      </div>

                      <UserRound size={17} className="text-neutral-400" />
                    </button>
                  ))
                ) : whatsappContacts.length > 0 ? (
                  whatsappContacts.map((contact) => {
                    const identifiers = resolveWhatsAppIdentifiers(contact);

                    return (
                      <div
                        key={contact.id}
                        className="flex items-center justify-between gap-3 border-b border-neutral-100 p-3 last:border-0"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {contact.name || "Contacto sin nombre"}
                          </p>

                          <p className="break-all text-xs text-neutral-500">
                            {identifiers.waId ||
                              identifiers.phone ||
                              "Sin identificador"}
                          </p>

                          <p className="mt-1 text-xs text-green-700">
                            Contacto de WhatsApp
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => selectWhatsAppContact(contact)}
                          className="shrink-0 rounded-lg bg-neutral-900 px-3 py-2 text-xs font-medium text-white"
                        >
                          Registrar
                        </button>
                      </div>
                    );
                  })
                ) : (
                  <p className="p-4 text-center text-sm text-neutral-500">
                    No encontramos coincidencias.
                  </p>
                )}
              </div>

              {error && (
                <p className="mt-3 text-sm text-red-600">{error}</p>
              )}

              <button
                type="button"
                disabled={!isValidSearch(search)}
                onClick={startManualRegistration}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-neutral-300 py-3 text-sm font-semibold text-neutral-700 hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <UserPlus size={17} />
                Registrar nueva clienta
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

