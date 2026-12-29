

import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

import {
  getClients,
  createClient,
  updateClient,
  deactivateClient,
  type Client,
  type ClientFormData,
} from "../../../services/clients.service";

interface UseClientsOptions {
  loadInitially?: boolean;
  onSaved?: () => void;
}

const emptyForm: ClientFormData = {
  name: "",
  dni: "",
  phone: "",
  username: "",
  birthdayDay: null,
  birthdayMonth: null,
  waId: "",
  bsuid: "",
};

export function useClients({
  loadInitially = true,
  onSaved,
}: UseClientsOptions = {}) {
  // Listado
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState("");
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);

  // Estados de carga
  const [loading, setLoading] = useState(loadInitially);
  const [loadingMore, setLoadingMore] = useState(false);
  const [saving, setSaving] = useState(false);

  // Formulario
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Client | null>(null);
  const [form, setForm] = useState<ClientFormData>(emptyForm);

  // Adelantos
  const [selectedClientForAdvances, setSelectedClientForAdvances] =
    useState<Client | null>(null);

  // Errores
  const [error, setError] = useState("");

  // Referencias
  const observerRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef(0);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cargar clientes
  const load = useCallback(
    async (term: string, next?: string, append = false) => {
      const id = ++requestRef.current;

      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }

      try {
        const result = await getClients({
          search: term,
          limit: 20,
          cursor: next,
        });

        if (id !== requestRef.current) return;

        setClients((current) =>
          append ? [...current, ...result.clients] : result.clients
        );

        setCursor(result.nextCursor);
        setHasMore(result.hasMore);
      } catch (err) {
        if (id === requestRef.current) {
          setError(
            err instanceof Error
              ? err.message
              : "Error al cargar clientes."
          );
        }
      } finally {
        if (id === requestRef.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    []
  );

  // Carga inicial opcional
  useEffect(() => {
    if (!loadInitially) return;

    const timer = setTimeout(() => {
      void load("");
    }, 0);

    return () => {
      clearTimeout(timer);
      requestRef.current++;

      if (searchTimer.current) {
        clearTimeout(searchTimer.current);
      }
    };
  }, [load, loadInitially]);

  // Búsqueda con debounce
  const handleSearch = (value: string) => {
    setSearch(value);

    if (searchTimer.current) {
      clearTimeout(searchTimer.current);
    }

    searchTimer.current = setTimeout(() => {
      setCursor(null);
      setHasMore(false);
      void load(value);
    }, 300);
  };

  // Cargar siguiente página
  const loadMore = useCallback(() => {
    if (!loading && !loadingMore && hasMore && cursor) {
      void load(search, cursor, true);
    }
  }, [loading, loadingMore, hasMore, cursor, search, load]);

  // Observador de paginación
  useEffect(() => {
    const element = observerRef.current;

    if (!element || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMore();
        }
      },
      { rootMargin: "180px" }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [loadMore, hasMore]);

  // Abrir formulario nuevo
  const openNew = () => {
    setEditing(null);
    setForm({ ...emptyForm });
    setError("");
    setShowForm(true);
  };

  // Abrir formulario de edición
  const openEdit = (client: Client) => {
    setEditing(client);

    setForm({
      name: client.name ?? "",
      dni: client.dni ?? "",
      phone: client.phone ?? "",
      username: client.username ?? "",
      birthdayDay: client.birthdayDay ?? null,
      birthdayMonth: client.birthdayMonth ?? null,
      waId: client.waId ?? "",
      bsuid: client.bsuid ?? "",
    });

    setError("");
    setShowForm(true);
  };

  // Cerrar formulario
  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
    setForm({ ...emptyForm });
    setError("");
  };

  // Guardar cliente
  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    setError("");

    if ((form.birthdayDay == null) !== (form.birthdayMonth == null)) {
      setError("Completa el día y el mes del cumpleaños.");
      return;
    }

    setSaving(true);

    try {
      const payload: ClientFormData = {
        ...form,
        name: form.name.trim(),
        dni: form.dni?.trim() || undefined,
        phone: form.phone?.trim() || undefined,
        username: form.username?.trim().replace(/^@/, "") || undefined,
        waId: form.waId?.trim() || undefined,
        bsuid: form.bsuid?.trim() || undefined,
      };

      if (editing) {
        const updated = await updateClient(editing.id, payload);

        setClients((current) =>
          current.map((client) =>
            client.id === updated.id ? updated : client
          )
        );
      } else {
        const created = await createClient(payload);

        if (!search) {
          setClients((current) => [created, ...current]);
        } else if (loadInitially) {
          void load(search);
        }
      }

      closeForm();
      onSaved?.();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo guardar el cliente."
      );
    } finally {
      setSaving(false);
    }
  };

  // Desactivar cliente
  const handleDeactivate = async (client: Client) => {
    if (!window.confirm(`¿Desactivar a ${client.name}?`)) return;

    try {
      await deactivateClient(client.id);

      setClients((current) =>
        current.filter((item) => item.id !== client.id)
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo desactivar."
      );
    }
  };

  // Abrir detalles de adelantos
  const openAdvanceDetails = (client: Client) => {
    setSelectedClientForAdvances(client);
  };

  // Cerrar detalles de adelantos
  const closeAdvanceDetails = () => {
    setSelectedClientForAdvances(null);
  };

  return {
    clients,
    search,
    handleSearch,
    loading,
    loadingMore,
    hasMore,
    observerRef,

    showForm,
    editing,
    form,
    setForm,
    saving,
    error,
    openNew,
    openEdit,
    closeForm,
    handleSave,
    handleDeactivate,

    selectedClientForAdvances,
    openAdvanceDetails,
    closeAdvanceDetails,
  };
}

