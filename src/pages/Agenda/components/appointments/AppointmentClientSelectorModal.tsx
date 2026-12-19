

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

function resolveWhatsAppIdentifiers(contact: WhatsAppContactMatch) {
  let phone: string | undefined;
  let waId: string | undefined;

  const candidates = [contact.waId, contact.phone];

  for (const candidate of candidates) {
    const value = candidate?.trim();

    if (!value) continue;

    if (value.startsWith("@")) {
      waId = value;
      continue;
    }

    const normalized = value.replace(/[\s()-]/g, "");

    if (/^\+?\d+$/.test(normalized)) {
      phone = value;
    }
  }

  return {
    phone,
    waId,
    bsuid: contact.bsuid?.trim() || undefined,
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

  useEffect(() => {
    if (!open) return;

    const term = search.trim();
    let cancelled = false;

    const timeout = window.setTimeout(async () => {
      if (!term) {
        setClients([]);
        setWhatsappContacts([]);
        setLoading(false);
        return;
      }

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

  function selectWhatsAppContact(contact: WhatsAppContactMatch) {
    const identifiers = resolveWhatsAppIdentifiers(contact);

    setContactForm({
      ...emptyForm,
      name: contact.name?.trim() || "",
      phone: identifiers.phone || "",
      waId: identifiers.waId || "",
      bsuid: identifiers.bsuid || "",
    });

    setRegistrationMode("whatsapp");
    setError(null);
  }

  function startManualRegistration() {
    setContactForm(emptyForm);
    setRegistrationMode("manual");
    setError(null);
  }

  async function handleRegisterContact() {
    if (registrationMode === null) return;

    const name =
      contactForm.name?.trim() ||
      (registrationMode === "whatsapp" ? "Contacto WhatsApp" : "");

    if (!name) {
      setError("Ingresa el nombre de la clienta.");
      return;
    }

    const phone = contactForm.phone?.trim() || undefined;
    const waId = contactForm.waId?.trim() || undefined;

    if (registrationMode === "whatsapp" && !phone && !waId) {
      setError("El contacto no tiene un teléfono ni un WAID válido.");
      return;
    }

    try {
      setSaving(true);
      setError(null);

      const data: ClientFormData = {
        name,
        phone,
        waId,
        bsuid: contactForm.bsuid?.trim() || undefined,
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

  // Identificadores disponibles del contacto seleccionado.
  const hasIdentifier = Boolean(
    contactForm.phone?.trim() ||
    contactForm.waId?.trim() ||
    contactForm.bsuid?.trim()
  );

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
          <div>
            <h2 className="text-lg font-bold text-neutral-900">
              Seleccionar clienta
            </h2>

            <p className="mt-1 text-sm text-neutral-500">
              Busca una clienta o registra un contacto nuevo.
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
            <div className="space-y-4">
              <div>
                <p className="font-semibold text-neutral-900">
                  {registrationMode === "whatsapp"
                    ? "Registrar contacto de WhatsApp"
                    : "Registrar nueva clienta"}
                </p>

                <p className="mt-1 text-xs text-neutral-500">
                  Completa el nombre para identificar a la clienta.
                </p>
              </div>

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

              {/* Identificadores del contacto seleccionado */}
              {hasIdentifier && (
                <div className="rounded-xl border border-blue-200 bg-blue-50 p-3">
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-blue-700">
                    Datos del contacto seleccionado
                  </p>

                  {contactForm.phone && (
                    <div className="mb-2">
                      <p className="text-xs text-neutral-500">
                        Teléfono
                      </p>
                      <p className="break-all text-sm font-semibold text-neutral-900">
                        {contactForm.phone}
                      </p>
                    </div>
                  )}

                  {contactForm.waId && (
                    <div className="mb-2">
                      <p className="text-xs text-neutral-500">
                        WAID
                      </p>
                      <p className="break-all text-sm font-semibold text-neutral-900">
                        {contactForm.waId}
                      </p>
                    </div>
                  )}

                  {contactForm.bsuid && (
                    <div>
                      <p className="text-xs text-neutral-500">
                        BSUID
                      </p>
                      <p className="break-all text-sm font-semibold text-neutral-900">
                        {contactForm.bsuid}
                      </p>
                    </div>
                  )}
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
                    (registrationMode === "manual" &&
                      !contactForm.name?.trim())
                  }
                  onClick={() => void handleRegisterContact()}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-neutral-900 px-3 py-3 text-sm font-medium text-white disabled:opacity-50"
                >
                  {saving ? "Registrando..." : "Registrar y seleccionar"}
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
                />

                <input
                  autoFocus
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Nombre, teléfono, DNI, WAID o BSUID..."
                  className="w-full rounded-xl border border-neutral-200 py-3 pl-10 pr-4 text-base outline-none focus:border-neutral-400"
                />
              </div>

              <div className="mt-3 max-h-64 overflow-y-auto rounded-xl border border-neutral-100">
                {loading ? (
                  <div className="flex items-center justify-center gap-2 p-5 text-sm text-neutral-400">
                    <LoaderCircle size={16} className="animate-spin" />
                    Buscando...
                  </div>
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

                        <p className="mt-0.5 text-xs text-neutral-500">
                          {client.phone || client.waId || "Sin identificador"}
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
                            {identifiers.phone ||
                              identifiers.waId ||
                              identifiers.bsuid ||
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
                    {search.trim()
                      ? "No encontramos coincidencias."
                      : "Busca una clienta para comenzar."}
                  </p>
                )}
              </div>

              {error && (
                <p className="mt-3 text-sm text-red-600">{error}</p>
              )}

              <button
                type="button"
                onClick={startManualRegistration}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-neutral-300 py-3 text-sm font-semibold text-neutral-700 hover:bg-neutral-50"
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

