

import { useEffect, useRef, useState } from "react";
import {
  Plus,
  Users,
  Search,
  X,
  Loader2,
  UserPlus,
  Phone,
  Mail,
  CreditCard,
} from "lucide-react";

import {
  getUsers,
  createUser,
  type AppUser,
} from "../../services/users.service";

export default function UsuariosPage() {
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [cursor, setCursor] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    dni: "",
    phone: "",
    password: "",
  });

  const observerRef = useRef<HTMLDivElement | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestRef = useRef(0);

  const loadUsers = async (term = "", nextCursor?: string, append = false) => {
    const requestId = ++requestRef.current;

    if (append) setLoadingMore(true);
    else setLoading(true);

    try {
      const result = await getUsers({
        search: term,
        limit: 20,
        cursor: nextCursor,
      });

      if (requestId !== requestRef.current) return;

      setUsers((previous) =>
        append ? [...previous, ...result.users] : result.users
      );
      setCursor(result.nextCursor);
      setHasMore(result.hasMore);
    } catch (err) {
      if (requestId === requestRef.current) {
        setError(err instanceof Error ? err.message : "Error al cargar usuarios.");
      }
    } finally {
      if (requestId === requestRef.current) {
        setLoading(false);
        setLoadingMore(false);
      }
    }
  };



useEffect(() => {
  let active = true;

  const initialLoad = async () => {
    try {
      const result = await getUsers({ limit: 20 });

      if (!active) return;

      setUsers(result.users);
      setCursor(result.nextCursor);
      setHasMore(result.hasMore);
    } catch (err) {
      if (!active) return;

      setError(
        err instanceof Error
          ? err.message
          : "Error al cargar usuarios."
      );
    } finally {
      if (active) {
        setLoading(false);
      }
    }
  };

  void initialLoad();

  return () => {
    active = false;
    requestRef.current++;

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
  };
}, []);


  const handleSearch = (value: string) => {
    setSearch(value);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      setCursor(null);
      setHasMore(false);
      loadUsers(value);
    }, 300);
  };

  const loadMore = () => {
    if (!loading && !loadingMore && hasMore && cursor) {
      loadUsers(search, cursor, true);
    }
  };

  useEffect(() => {
    const element = observerRef.current;
    if (!element || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { rootMargin: "150px" }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [hasMore, cursor, loading, loadingMore, search]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (form.password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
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
      setForm({
        name: "",
        email: "",
        dni: "",
        phone: "",
        password: "",
      });
      setShowForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo crear el usuario.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen p-5 md:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-neutral-950">
              Usuarios
            </h1>
            <p className="mt-1 text-sm text-neutral-500">
              Administra los trabajadores de tu empresa.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setError("");
              setShowForm(true);
            }}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-neutral-950 px-4 text-sm font-medium text-white hover:bg-neutral-800"
          >
            <Plus size={18} />
            Nuevo usuario
          </button>
        </div>

        <div className="mt-8 rounded-2xl border border-neutral-200 bg-white p-4">
          <div className="relative max-w-sm">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
            />
            <input
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Buscar por nombre, DNI o teléfono..."
              className="h-11 w-full rounded-xl border border-neutral-200 pl-10 pr-4 text-sm outline-none focus:border-neutral-400"
            />
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <Loader2 className="animate-spin text-neutral-400" />
            </div>
          ) : users.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center text-center">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-neutral-100">
                <Users size={22} className="text-neutral-500" />
              </div>
              <p className="mt-4 text-sm font-medium text-neutral-900">
                {search ? "No encontramos resultados" : "Tu equipo está vacío"}
              </p>
              <p className="mt-1 max-w-xs text-sm text-neutral-500">
                {search
                  ? "Prueba con otro nombre, DNI o teléfono."
                  : "Registra tu primer trabajador para comenzar."}
              </p>
            </div>
          ) : (
            <div className="mt-5 divide-y divide-neutral-100">
              {users.map((user) => (
                <div
                  key={user.id}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-medium text-neutral-900">{user.name}</p>
                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-500">
                      <span>{user.email}</span>
                      {user.dni && <span>DNI: {user.dni}</span>}
                      {user.phone && <span>{user.phone}</span>}
                    </div>
                  </div>

                  <span
                    className={`w-fit rounded-full px-3 py-1 text-xs font-medium ${
                      user.status === "ACTIVE"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-neutral-100 text-neutral-500"
                    }`}
                  >
                    {user.status === "ACTIVE" ? "Activo" : "Inactivo"}
                  </span>
                </div>
              ))}

              <div ref={observerRef} className="flex justify-center py-5">
                {loadingMore && (
                  <Loader2 size={20} className="animate-spin text-neutral-400" />
                )}
                {!hasMore && users.length > 0 && (
                  <span className="text-xs text-neutral-400">
                    No hay más usuarios.
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-neutral-100 p-5">
                <div>
                  <h2 className="text-lg font-semibold text-neutral-950">
                    Nuevo usuario
                  </h2>
                  <p className="mt-1 text-sm text-neutral-500">
                    Registra un trabajador en tu empresa.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleCreate} className="space-y-4 p-5">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                    Nombre completo
                  </label>
                  <div className="relative">
                    <UserPlus className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={17} />
                    <input
                      required
                      minLength={2}
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Nombre del trabajador"
                      className="h-11 w-full rounded-xl border border-neutral-200 pl-10 pr-3 text-sm outline-none focus:border-neutral-400"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                      DNI
                    </label>
                    <div className="relative">
                      <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={17} />
                      <input
                        value={form.dni}
                        onChange={(e) => setForm({ ...form, dni: e.target.value })}
                        placeholder="DNI"
                        className="h-11 w-full rounded-xl border border-neutral-200 pl-10 pr-3 text-sm outline-none focus:border-neutral-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                      Teléfono
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={17} />
                      <input
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="Teléfono"
                        className="h-11 w-full rounded-xl border border-neutral-200 pl-10 pr-3 text-sm outline-none focus:border-neutral-400"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                    Correo electrónico
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={17} />
                    <input
                      required
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="correo@empresa.com"
                      className="h-11 w-full rounded-xl border border-neutral-200 pl-10 pr-3 text-sm outline-none focus:border-neutral-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                    Contraseña inicial
                  </label>
                  <input
                    required
                    type="password"
                    minLength={8}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Mínimo 8 caracteres"
                    className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-neutral-400"
                  />
                </div>

                {error && (
                  <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                    {error}
                  </p>
                )}

                <div className="flex justify-end gap-3 border-t border-neutral-100 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="h-11 rounded-xl border border-neutral-200 px-4 text-sm font-medium text-neutral-700"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-neutral-950 px-5 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-60"
                  >
                    {saving && <Loader2 size={16} className="animate-spin" />}
                    Crear usuario
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

