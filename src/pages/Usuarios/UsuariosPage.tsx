

import { useCallback, useEffect, useRef, useState } from "react";

import {
  getUsers,
  createUser,
  type AppUser,
} from "../../services/users.service";

import UsersHeader from "./components/UsersHeader";
import UsersSearch from "./components/UsersSearch";
import UsersList from "./components/UsersList";
import CreateUserModal, {
  type CreateUserForm,
} from "./components/CreateUserModal";
import ChangeUserPasswordModal from "./components/ChangeUserPasswordModal";

const INITIAL_FORM: CreateUserForm = {
  name: "",
  email: "",
  dni: "",
  phone: "",
  password: "",
};

export default function UsuariosPage() {
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState<AppUser[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [cursor, setCursor] = useState<string | null>(null);

  const [listError, setListError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [form, setForm] = useState<CreateUserForm>(INITIAL_FORM);

  const [selectedPasswordUser, setSelectedPasswordUser] =
    useState<AppUser | null>(null);

  const observerRef = useRef<HTMLDivElement | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestRef = useRef(0);

  // Cargar usuarios.
  const loadUsers = useCallback(
    async (term = "", nextCursor?: string, append = false) => {
      const requestId = ++requestRef.current;

      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        setListError("");
      }

      try {
        const result = await getUsers({
          search: term,
          limit: 20,
          cursor: nextCursor,
        });

        // Ignorar respuestas de peticiones anteriores.
        if (requestId !== requestRef.current) return;

        setUsers((previous) =>
          append ? [...previous, ...result.users] : result.users
        );

        setCursor(result.nextCursor);
        setHasMore(result.hasMore);
      } catch (err) {
        if (requestId === requestRef.current) {
          setListError(
            err instanceof Error
              ? err.message
              : "Error al cargar usuarios."
          );
        }
      } finally {
        if (requestId === requestRef.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    []
  );

  // Carga inicial.
  useEffect(() => {
    const timer = setTimeout(() => {
      void loadUsers();
    }, 0);

    return () => {
      clearTimeout(timer);

      requestRef.current++;

      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [loadUsers]);

  // Búsqueda con debounce.
  const handleSearch = (value: string) => {
    setSearch(value);
    setListError("");

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      setCursor(null);
      setHasMore(false);
      void loadUsers(value);
    }, 300);
  };

  // Cargar siguiente página.
  const loadMore = useCallback(() => {
    if (!loading && !loadingMore && hasMore && cursor) {
      void loadUsers(search, cursor, true);
    }
  }, [loading, loadingMore, hasMore, cursor, search, loadUsers]);

  // Scroll infinito.
  useEffect(() => {
    const element = observerRef.current;

    if (!element || !hasMore || loading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMore();
        }
      },
      { rootMargin: "150px" }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [hasMore, cursor, loading, loadingMore, loadMore]);

  // Abrir formulario.
  const openCreateModal = () => {
    setFormError("");
    setForm(INITIAL_FORM);
    setShowForm(true);
  };

  // Crear usuario.
  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError("");

    if (form.password.length < 8) {
      setFormError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    setSaving(true);

    try {
      const newUser = await createUser({
        name: form.name,
        email: form.email,
        password: form.password,
        dni: form.dni || undefined,
        phone: form.phone || undefined,
      });

      setUsers((previous) => [newUser, ...previous]);

      setForm(INITIAL_FORM);
      setShowForm(false);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "No se pudo crear el usuario."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen p-5 md:p-8">
      <div className="mx-auto max-w-7xl">
        <UsersHeader onCreate={openCreateModal} />

        <div className="mt-8 rounded-2xl border border-neutral-200 bg-white p-4">
          <UsersSearch
            value={search}
            onChange={handleSearch}
          />

          <UsersList
            users={users}
            loading={loading}
            loadingMore={loadingMore}
            hasMore={hasMore}
            search={search}
            error={listError}
            observerRef={observerRef}
            onChangePassword={setSelectedPasswordUser}
          />
        </div>

        {showForm && (
          <CreateUserModal
            form={form}
            saving={saving}
            error={formError}
            onChange={setForm}
            onClose={() => {
              if (!saving) {
                setShowForm(false);
              }
            }}
            onSubmit={handleCreate}
          />
        )}

        {selectedPasswordUser && (
          <ChangeUserPasswordModal
            user={selectedPasswordUser}
            onClose={() => setSelectedPasswordUser(null)}
            onSuccess={() => setSelectedPasswordUser(null)}
          />
        )}
      </div>
    </div>
  );
}

