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

const emptyForm: ClientFormData = {
  name: "",
  dni: "",
  phone: "",
  waId: "",
  bsuid: "",
  birthdayDay: null,
  birthdayMonth: null,
};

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

  const [registeringContact, setRegisteringContact] =
    useState<WhatsAppContactMatch | null>(null);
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
        if (!cancelled) setLoading(false);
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
      setRegisteringContact(null);
      setContactForm(emptyForm);
      setError(null);
    }
  }, [open]);

  function selectWhatsAppContact(contact: WhatsAppContactMatch) {
    setContactForm({
      ...emptyForm,
      name: contact.name ?? "",
      phone: contact.phone ?? "",
      waId: contact.waId ?? "",
      bsuid: contact.bsuid ?? "",
    });
    setRegisteringContact(contact);
    setError(null);
  }

  async function handleRegisterContact() {
    if (!contactForm.name?.trim()) {
      setError("Ingresa el nombre de la clienta.");
      return;
    }

    try {
      setSaving(true);
      setError(null);

      const created = await createClient({
        ...contactForm,
        name: contactForm.name.trim(),
        phone: contactForm.phone?.trim() || undefined,
        dni: contactForm.dni?.trim() || undefined,
        waId: contactForm.waId?.trim() || undefined,
        bsuid: contactForm.bsuid?.trim() || undefined,
      });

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
          {registeringContact ? (
            <div className="space-y-4">
              <div>
                <p className="font-semibold text-neutral-900">
                  Registrar como clienta
                </p>
                <p className="mt-1 text-xs text-neutral-500">
                  Revisa los datos encontrados en WhatsApp.
                </p>
              </div>

              {(
                [
                  ["Nombre", "name"],
                  ["Teléfono", "phone"],
                  ["DNI", "dni"],
                ] as const
              ).map(([label, field]) => (
                <label key={field} className="block space-y-1 text-sm">
                  {label}
                  <input
                    value={contactForm[field] ?? ""}
                    onChange={(event) =>
                      setContactForm((current) => ({
                        ...current,
                        [field]: event.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-neutral-200 p-3 text-base"
                  />
                </label>
              ))}

              <div className="rounded-lg bg-neutral-50 p-3 text-xs text-neutral-500">
                <p>WAID: {contactForm.waId || "No disponible"}</p>
                <p className="mt-1">
                  BSUID: {contactForm.bsuid || "No disponible"}
                </p>
              </div>

              {error && <p className="text-sm text-red-600">{error}</p>}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setRegisteringContact(null);
                    setError(null);
                  }}
                  className="flex-1 rounded-xl border px-3 py-2.5 text-sm"
                >
                  Volver
                </button>

                <button
                  type="button"
                  disabled={saving || !contactForm.name?.trim()}
                  onClick={() => void handleRegisterContact()}
                  className="flex-1 rounded-xl bg-neutral-900 px-3 py-2.5 text-sm font-medium text-white disabled:opacity-50"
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
                          {client.phone || "Sin teléfono"}
                        </p>
                      </div>
                      <UserRound size={17} className="text-neutral-400" />
                    </button>
                  ))
                ) : whatsappContacts.length > 0 ? (
                  whatsappContacts.map((contact) => (
                    <div
                      key={contact.id}
                      className="flex items-center justify-between gap-3 border-b border-neutral-100 p-3 last:border-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {contact.name || "Contacto sin nombre"}
                        </p>
                        <p className="text-xs text-neutral-500">
                          {contact.phone || "Sin teléfono"}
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
                  ))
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
                onClick={() => {
                  setContactForm(emptyForm);
                  setRegisteringContact({
                    id: "manual",
                    name: "",
                    phone: "",
                    waId: "",
                    bsuid: "",
                  } as WhatsAppContactMatch);
                }}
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
