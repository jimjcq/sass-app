

import { useEffect, useState } from "react";
import {
  Search,
  UserRound,
  UserPlus,
  LoaderCircle,
  X,
  ArrowLeft,
  Phone,
  AtSign,
  CheckCircle2,
  Sparkles,
  AlertCircle,
} from "lucide-react";

import {
  lookupClients,
  createClient,
  type Client,
  type ClientFormData,
} from "../../../../services/clients.service";

interface Props {
  open: boolean;
  onClose: () => void;
  onSelect: (client: Client) => void;
}

function getIdentifierType(value: string): "phone" | "waId" | "username" | null {
  const term = value.trim();

  if (/^@[a-zA-Z0-9._-]+$/.test(term)) return "username";
  if (/^\+?\d+$/.test(term)) return "phone";

  return null;
}

function isValidSearch(value: string) {
  return getIdentifierType(value) !== null;
}

export default function AppointmentClientSelectorModal({
  open,
  onClose,
  onSelect,
}: Props) {
  const [mode, setMode] = useState<"search" | "register">("search");

  const [search, setSearch] = useState("");
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");

  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || mode !== "search") return;

    const term = search.trim();
    let cancelled = false;

    if (!term || !isValidSearch(term)) {
      setClients([]);
      setLoading(false);
      setError(null);
      return;
    }

    const timeout = window.setTimeout(async () => {
      try {
        setLoading(true);
        setError(null);

        const result = await lookupClients(term);

        if (!cancelled) {
          setClients(result.clients);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "No se pudo realizar la búsqueda."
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
  }, [search, open, mode]);

  useEffect(() => {
    if (!open) {
      setMode("search");
      setSearch("");
      setName("");
      setIdentifier("");
      setClients([]);
      setError(null);
      setLoading(false);
      setSaving(false);
    }
  }, [open]);

  function startRegistration() {
    setIdentifier(search.trim());
    setName("");
    setError(null);
    setMode("register");
  }

  function handleIdentifierChange(value: string) {
    setIdentifier(value.replace(/[^a-zA-Z0-9@+._-]/g, ""));
  }

  async function handleRegister() {
    const cleanName = name.trim();
    const cleanIdentifier = identifier.trim();
    const type = getIdentifierType(cleanIdentifier);

    if (!cleanName) {
      setError("Ingresa el nombre de la clienta.");
      return;
    }

    if (!type) {
      setError("Ingresa un teléfono o WAID válido.");
      return;
    }

    try {
      setSaving(true);
      setError(null);
const data: ClientFormData = {
  name: cleanName,
  phone: type === "phone" ? cleanIdentifier : undefined,
  waId: undefined,
  username: type === "username"
    ? cleanIdentifier.replace(/^@/, "")
    : undefined,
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

  const identifierType = getIdentifierType(identifier);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-neutral-950/45 p-3 backdrop-blur-sm sm:p-5"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="client-selector-title"
        className="w-full max-w-lg overflow-hidden rounded-[28px] border border-white/70 bg-white shadow-[0_24px_80px_rgba(0,0,0,0.18)] animate-in fade-in zoom-in-95 duration-200"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <header className="relative flex items-center justify-between border-b border-neutral-100 px-6 py-5 sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            {mode === "register" && (
              <button
                type="button"
                onClick={() => {
                  setMode("search");
                  setError(null);
                }}
                className="flex size-10 shrink-0 items-center justify-center rounded-xl text-neutral-500 transition hover:bg-violet-50 hover:text-violet-700"
                aria-label="Volver"
              >
                <ArrowLeft size={20} />
              </button>
            )}

            <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
              {mode === "search" ? (
                <UserRound size={21} />
              ) : (
                <UserPlus size={21} />
              )}
            </div>

            <div className="min-w-0">
              <h2
                id="client-selector-title"
                className="text-lg font-bold tracking-tight text-neutral-900"
              >
                {mode === "search"
                  ? "Seleccionar clienta"
                  : "Nueva clienta"}
              </h2>

              <p className="mt-0.5 text-sm text-neutral-500">
                {mode === "search"
                  ? "Busca o registra una nueva clienta."
                  : "Completa los datos para continuar."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="ml-3 flex size-10 shrink-0 items-center justify-center rounded-xl text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-800"
            aria-label="Cerrar"
          >
            <X size={20} />
          </button>
        </header>

        <div className="p-6 sm:p-7">
          {mode === "search" ? (
            <>
              {/* Buscador */}
              <div>
                <label
                  htmlFor="client-search"
                  className="mb-2 block text-xs font-semibold uppercase tracking-wider text-neutral-500"
                >
                  Buscar clienta
                </label>

                <div className="group relative">
                  <Search
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400 transition group-focus-within:text-violet-600"
                  />

                  <input
                    id="client-search"
                    autoFocus
                    value={search}
                    onChange={(event) =>
                      setSearch(
                        event.target.value.replace(
                          /[^a-zA-Z0-9@+._-]/g,
                          ""
                        )
                      )
                    }
                    placeholder="Teléfono o WAID (@...)"
                    className="h-14 w-full rounded-2xl border border-neutral-200 bg-neutral-50/70 pl-12 pr-4 text-base text-neutral-900 outline-none transition placeholder:text-neutral-400 hover:border-neutral-300 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
                  />

                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      className="absolute right-3 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
                      aria-label="Limpiar búsqueda"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>

                <p className="mt-2 flex items-center gap-1.5 text-xs text-neutral-400">
                  <Phone size={12} />
                  Teléfono
                  <span className="mx-1 text-neutral-300">·</span>
                  <AtSign size={12} />
                  Identificador de WhatsApp
                </p>
              </div>

              {/* Resultados */}
              <div className="mt-5 min-h-[150px]">
                {loading ? (
                  <div className="flex flex-col items-center justify-center py-10">
                    <div className="flex size-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
                      <LoaderCircle size={22} className="animate-spin" />
                    </div>
                    <p className="mt-3 text-sm font-medium text-neutral-600">
                      Buscando clientas...
                    </p>
                  </div>
                ) : !search.trim() ? (
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-200 bg-neutral-50/70 px-4 py-8">
                    <div className="flex size-12 items-center justify-center rounded-2xl bg-white text-neutral-400 shadow-sm">
                      <Search size={21} />
                    </div>
                    <p className="mt-3 text-sm font-medium text-neutral-600">
                      Busca una clienta
                    </p>
                    <p className="mt-1 text-xs text-neutral-400">
                      Ingresa su teléfono o WAID.
                    </p>
                  </div>
                ) : !isValidSearch(search) ? (
                  <div className="rounded-2xl bg-amber-50 px-4 py-5 text-center">
                    <AlertCircle className="mx-auto text-amber-600" size={21} />
                    <p className="mt-2 text-sm font-medium text-amber-800">
                      Identificador no válido
                    </p>
                    <p className="mt-1 text-xs text-amber-700">
                      Utiliza un número o un WAID que comience con @.
                    </p>
                  </div>
                ) : error ? (
                  <div className="rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                  </div>
                ) : clients.length > 0 ? (
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                        Resultados
                      </p>
                      <span className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700">
                        {clients.length}
                      </span>
                    </div>

                    <div className="space-y-1">
                      {clients.map((client) => (
                        <button
                          key={client.id}
                          type="button"
                          onClick={() => onSelect(client)}
                          className="group flex w-full items-center gap-3 rounded-2xl border border-transparent p-3 text-left transition hover:border-violet-100 hover:bg-violet-50/70 active:scale-[0.99]"
                        >
                          <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-100 to-indigo-100 text-violet-700">
                            <UserRound size={20} />
                          </div>

<div className="min-w-0 flex-1">
  <p className="truncate text-sm font-semibold text-neutral-900">
    {client.name}
  </p>

  <div className="mt-1 space-y-1">
    {client.phone && (
      <p className="truncate text-xs text-neutral-500">
        Teléfono: {client.phone}
      </p>
    )}

    {client.waId && (
      <p className="truncate text-xs text-neutral-500">
        WAID: {client.waId}
      </p>
    )}

    {client.username && (
      <p className="truncate text-xs text-neutral-500">
        Username: @{client.username.replace(/^@/, "")}
      </p>
    )}

    {client.bsuid && (
      <p className="truncate text-xs text-neutral-500">
        BSUID: {client.bsuid}
      </p>
    )}
  </div>
</div>

                          <div className="flex size-8 shrink-0 items-center justify-center rounded-xl text-neutral-300 transition group-hover:bg-white group-hover:text-violet-600">
                            <CheckCircle2 size={19} />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-200 bg-neutral-50/70 px-4 py-8">
                    <div className="flex size-12 items-center justify-center rounded-2xl bg-white text-neutral-400 shadow-sm">
                      <UserRound size={21} />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-neutral-700">
                      No encontramos clientas
                    </p>
                    <p className="mt-1 text-xs text-neutral-400">
                      Puedes registrar una nueva clienta.
                    </p>
                  </div>
                )}
              </div>

              {/* Acción de registro */}
              <div className="mt-4 border-t border-neutral-100 pt-4">
                <button
                  type="button"
                  disabled={!isValidSearch(search) || loading}
                  onClick={startRegistration}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-violet-200 bg-violet-50/70 text-sm font-semibold text-violet-700 transition hover:border-violet-300 hover:bg-violet-100 disabled:cursor-not-allowed disabled:border-neutral-100 disabled:bg-neutral-50 disabled:text-neutral-300"
                >
                  <UserPlus size={18} />
                  Registrar nueva clienta
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Formulario */}
              <div className="mb-5 rounded-2xl bg-violet-50/70 p-4">
                <div className="flex items-start gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-violet-700 shadow-sm">
                    <Sparkles size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-violet-900">
                      Registro de clienta
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-violet-700">
                      Guarda sus datos para poder gestionar sus próximas citas.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <label
                    htmlFor="client-name"
                    className="mb-2 block text-sm font-semibold text-neutral-700"
                  >
                    Nombre de la clienta
                  </label>

                  <input
                    id="client-name"
                    autoFocus
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Ej. María Fernanda"
                    className="h-12 w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-4 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 hover:border-neutral-300 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
                  />
                </div>

                <div>
<label
  htmlFor="client-identifier"
  className="mb-2 block text-sm font-semibold text-neutral-700"
>
  Teléfono o username
</label>

                  <input
                    id="client-identifier"
                    value={identifier}
                    onChange={(event) =>
                      handleIdentifierChange(event.target.value)
                    }
placeholder="Teléfono o username (@usuario)"
                    className="h-12 w-full rounded-xl border border-neutral-200 bg-neutral-50/60 px-4 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 hover:border-neutral-300 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100"
                  />

                  {identifier && identifierType && (
                    <div className="mt-2 flex items-center gap-2 text-xs text-emerald-700">
                      <CheckCircle2 size={14} />
                      Se guardará como{" "}
                      <span className="font-semibold">
{identifierType === "username" ? "Username" : "Teléfono"}
                      </span>
                    </div>
                  )}

                  {!identifierType && identifier && (
                    <p className="mt-2 text-xs text-amber-600">
                      Ingresa un número válido o un WAID que comience con @.
                    </p>
                  )}
                </div>

                {error && (
                  <div className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">
                    <AlertCircle size={17} className="mt-0.5 shrink-0" />
                    {error}
                  </div>
                )}

                <button
                  type="button"
                  disabled={
                    saving ||
                    !name.trim() ||
                    !identifierType
                  }
                  onClick={() => void handleRegister()}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-violet-600 text-sm font-semibold text-white shadow-lg shadow-violet-600/15 transition hover:bg-violet-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-neutral-300 disabled:shadow-none"
                >
                  {saving ? (
                    <>
                      <LoaderCircle size={18} className="animate-spin" />
                      Registrando...
                    </>
                  ) : (
                    <>
                      <UserPlus size={18} />
                      Registrar y seleccionar
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

