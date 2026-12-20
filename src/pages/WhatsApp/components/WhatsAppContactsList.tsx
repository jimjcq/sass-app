

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Search,
  Users,
  LoaderCircle,
  RefreshCw,
  MessageCircle,
} from "lucide-react";

interface WhatsAppContact {
  id: string;
  waId: string | null;
  bsuid: string | null;
  phone: string | null;
  name: string | null;
  username: string | null; // Nuevo
  firstContactAt: string;
  lastContactAt: string;
  inboundCount: number;
  outboundCount: number;
}

interface ContactsResponse {
  contacts: WhatsAppContact[];
  nextCursor: string | null;
  hasMore: boolean;
}

const API_URL = (
  import.meta.env.VITE_API_URL ?? "http://localhost:3000/api"
).replace(/\/+$/, "");

const PAGE_SIZE = 20;

export default function WhatsAppContactsList() {
  const [contacts, setContacts] = useState<WhatsAppContact[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [cursor, setCursor] = useState<string | null>(null);
  const [error, setError] = useState("");

  const observerRef = useRef<HTMLDivElement | null>(null);
  const requestRef = useRef(false);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadContacts = useCallback(
    async (reset = false, searchValue = search) => {
      if (requestRef.current) return;

      requestRef.current = true;

      if (reset) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      setError("");

      try {
        const params = new URLSearchParams();
        params.set("limit", String(PAGE_SIZE));

        if (!reset && cursor) {
          params.set("cursor", cursor);
        }

        if (searchValue.trim()) {
          params.set("search", searchValue.trim());
        }

        const response = await fetch(
          `${API_URL}/whatsapp/contacts?${params.toString()}`,
          {
            method: "GET",
            credentials: "include",
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "No se pudieron cargar los contactos."
          );
        }

        const data = result.data as ContactsResponse;

        setContacts((previous) =>
          reset ? data.contacts : [...previous, ...data.contacts]
        );

        setCursor(data.nextCursor);
        setHasMore(data.hasMore);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Error al cargar contactos."
        );
      } finally {
        requestRef.current = false;
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [cursor, search]
  );

  useEffect(() => {
    setContacts([]);
    setCursor(null);
    setHasMore(true);

    if (searchTimer.current) {
      clearTimeout(searchTimer.current);
    }

    searchTimer.current = setTimeout(() => {
      void loadContacts(true, search);
    }, 300);

    return () => {
      if (searchTimer.current) {
        clearTimeout(searchTimer.current);
      }
    };
  }, [search]);

  useEffect(() => {
    const element = observerRef.current;

    if (!element || !hasMore || loading || loadingMore || error) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void loadContacts(false);
        }
      },
      { rootMargin: "200px" }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [hasMore, loading, loadingMore, error, loadContacts]);

  const formatDate = (date: string) => {
    return new Intl.DateTimeFormat("es-PE", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(date));
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex flex-col gap-4 border-b border-neutral-200 p-5 dark:border-neutral-800 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-600 dark:bg-green-950">
            <Users size={20} />
          </div>

          <div>
            <h2 className="font-semibold text-neutral-900 dark:text-white">
              Contactos de WhatsApp
            </h2>
            <p className="text-sm text-neutral-500">
              Personas que han escrito a tu empresa.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setCursor(null);
            setHasMore(true);
            void loadContacts(true);
          }}
          disabled={loading || loadingMore}
          className="flex items-center justify-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-600 hover:bg-neutral-50 disabled:opacity-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
        >
          <RefreshCw size={15} />
          Actualizar
        </button>
      </div>

      <div className="p-5">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
          />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por nombre o teléfono..."
            className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-3 pl-10 pr-4 text-sm text-neutral-900 outline-none focus:border-green-500 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
          />
        </div>
      </div>

      <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
        {loading && contacts.length === 0 ? (
          <div className="flex justify-center py-12">
            <LoaderCircle className="animate-spin text-neutral-400" />
          </div>
        ) : error && contacts.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm text-red-500">{error}</p>
            <button
              onClick={() => void loadContacts(true)}
              className="mt-3 text-sm font-medium underline"
            >
              Reintentar
            </button>
          </div>
        ) : contacts.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-12 text-center">
            <Users size={35} className="text-neutral-300" />
            <p className="mt-3 font-medium text-neutral-700 dark:text-neutral-200">
              No hay contactos todavía
            </p>
            <p className="mt-1 text-sm text-neutral-500">
              Cuando alguien escriba por WhatsApp aparecerá aquí.
            </p>
          </div>
        ) : (
          contacts.map((contact) => (
            <div
              key={contact.id}
              className="flex items-center gap-3 px-5 py-4 transition hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-600 dark:bg-green-950">
                <Users size={19} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-neutral-900 dark:text-white">
                  {contact.name || "Contacto sin nombre"}
                </p>
<p className="mt-0.5 truncate text-xs text-neutral-500">
  Username: {contact.username ? `@${contact.username.replace(/^@/, "")}` : "No disponible"}
</p>
                <p className="mt-0.5 truncate text-xs text-neutral-500">
                  Teléfono: {contact.phone || "No disponible"}
                </p>

                <div className="mt-2 flex flex-col gap-1">
                  <p className="break-all text-xs text-neutral-500">
                    <span className="font-semibold text-neutral-700 dark:text-neutral-300">
                      WA ID:
                    </span>{" "}
                    {contact.waId || "No disponible"}
                  </p>

                  <p className="break-all text-xs text-neutral-500">
                    <span className="font-semibold text-neutral-700 dark:text-neutral-300">
                      BSUID:
                    </span>{" "}
                    {contact.bsuid || "No disponible"}
                  </p>
                </div>
              </div>

              <div className="hidden shrink-0 text-right sm:block">
                <p className="text-xs text-neutral-500">
                  {formatDate(contact.lastContactAt)}
                </p>

                <p className="mt-1 flex items-center justify-end gap-1 text-xs text-green-600">
                  <MessageCircle size={12} />
                  {contact.inboundCount} mensajes
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      {error && contacts.length > 0 && (
        <div className="p-4 text-center text-sm text-red-500">
          {error}
          <button
            onClick={() => void loadContacts(false)}
            className="ml-2 underline"
          >
            Reintentar
          </button>
        </div>
      )}

      {loadingMore && (
        <div className="flex justify-center gap-2 py-5 text-sm text-neutral-500">
          <LoaderCircle size={18} className="animate-spin" />
          Cargando más contactos...
        </div>
      )}

      {!loading && !hasMore && contacts.length > 0 && (
        <p className="py-5 text-center text-xs text-neutral-400">
          Has llegado al final de tus contactos.
        </p>
      )}

      <div ref={observerRef} className="h-2" />
    </section>
  );
}

