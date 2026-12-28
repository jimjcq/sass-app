

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Power,
  Wallet,
  CreditCard,
  Smartphone,
  ArrowLeftRight,
  Banknote,
  X,
  Loader2,
  Percent,
} from "lucide-react";

import {
  getPaymentMethods,
  createPaymentMethod,
  updatePaymentMethod,
  type PaymentMethod,
  type PaymentMethodInput,
} from "../../services/payment-methods.service";

const initialForm: PaymentMethodInput = {
  name: "",
  commissionType: "NONE",
  commissionValue: 0,
};

function getMethodIcon(name: string) {
  const value = name.toLowerCase();

  if (value.includes("yape") || value.includes("plin")) return Smartphone;
  if (value.includes("tarjeta")) return CreditCard;
  if (value.includes("transfer")) return ArrowLeftRight;
  if (value.includes("efectivo")) return Banknote;

  return Wallet;
}

function formatCommission(method: PaymentMethod) {
  const value = Number(method.commissionValue);

  if (method.commissionType === "PERCENTAGE") return `${value}%`;
  if (method.commissionType === "FIXED") return `S/ ${value.toFixed(2)}`;

  return "Sin comisión";
}

export default function MetodosPagoPage() {
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showInactive, setShowInactive] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PaymentMethod | null>(null);
  const [form, setForm] = useState<PaymentMethodInput>(initialForm);

  const loadMethods = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getPaymentMethods();
      setMethods(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron cargar los métodos de pago.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadMethods();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadMethods]);

  const filteredMethods = useMemo(() => {
    return methods.filter((method) => {
      const matchesSearch = method.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesStatus = showInactive || method.isActive;

      return matchesSearch && matchesStatus;
    });
  }, [methods, search, showInactive]);

  const activeCount = methods.filter((method) => method.isActive).length;
  const inactiveCount = methods.length - activeCount;

  function openCreate() {
    setEditing(null);
    setForm({ ...initialForm });
    setError("");
    setModalOpen(true);
  }

  function openEdit(method: PaymentMethod) {
    setEditing(method);
    setForm({
      name: method.name,
      commissionType: method.commissionType,
      commissionValue: Number(method.commissionValue),
    });
    setError("");
    setModalOpen(true);
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Ingresa el nombre del método de pago.");
      return;
    }

    if (
      form.commissionValue < 0 ||
      (form.commissionType === "PERCENTAGE" && form.commissionValue > 100)
    ) {
      setError("El valor de la comisión no es válido.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        commissionValue:
          form.commissionType === "NONE" ? 0 : Number(form.commissionValue),
      };

      if (editing) {
        await updatePaymentMethod(editing.id, payload);
      } else {
        await createPaymentMethod(payload);
      }

      setModalOpen(false);
      await loadMethods();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo guardar el método.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(method: PaymentMethod) {
    const action = method.isActive ? "desactivar" : "activar";

    if (!window.confirm(`¿Deseas ${action} "${method.name}"?`)) return;

    setError("");

    try {
      await updatePaymentMethod(method.id, {
        isActive: !method.isActive,
      });
      await loadMethods();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo cambiar el estado.",
      );
    }
  }

  return (
    <div className="min-h-full bg-[#fafafa] p-5 md:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-neutral-950">
              Métodos de pago
            </h1>
            <p className="mt-2 text-sm text-neutral-500">
              Administra las formas de pago y sus comisiones.
            </p>
          </div>

          <button
            onClick={openCreate}
            className="flex items-center gap-2 rounded-xl bg-neutral-950 px-5 py-3 text-sm font-medium text-white transition hover:bg-neutral-800"
          >
            <Plus size={18} />
            Nuevo método
          </button>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-neutral-200 bg-white p-4">
            <p className="text-xs text-neutral-500">Total registrados</p>
            <p className="mt-2 text-2xl font-semibold">{methods.length}</p>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-4">
            <p className="text-xs text-neutral-500">Activos</p>
            <p className="mt-2 text-2xl font-semibold text-emerald-700">
              {activeCount}
            </p>
          </div>

          <div className="col-span-2 rounded-2xl border border-neutral-200 bg-white p-4 sm:col-span-1">
            <p className="text-xs text-neutral-500">Inactivos</p>
            <p className="mt-2 text-2xl font-semibold text-neutral-500">
              {inactiveCount}
            </p>
          </div>
        </div>

        <div className="rounded-3xl border border-neutral-200 bg-white p-5 md:p-6">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-md">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar método de pago..."
                className="w-full rounded-xl border border-neutral-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-neutral-400"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-sm text-neutral-600">
              <input
                type="checkbox"
                checked={showInactive}
                onChange={(event) => setShowInactive(event.target.checked)}
                className="h-4 w-4 accent-black"
              />
              Mostrar inactivos
            </label>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex justify-center py-20 text-neutral-400">
              <Loader2 className="animate-spin" size={25} />
            </div>
          ) : filteredMethods.length === 0 ? (
            <div className="py-20 text-center">
              <Wallet className="mx-auto mb-3 text-neutral-300" size={38} />
              <p className="font-medium text-neutral-700">
                {search
                  ? "No se encontraron resultados."
                  : "Aún no tienes métodos de pago."}
              </p>
              <p className="mt-1 text-sm text-neutral-400">
                Registra tu primer método para comenzar.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredMethods.map((method) => {
                const Icon = getMethodIcon(method.name);

                return (
                  <article
                    key={method.id}
                    className="group rounded-2xl border border-neutral-200 bg-white p-5 transition duration-200 hover:-translate-y-0.5 hover:border-neutral-300 hover:shadow-md"
                  >
                    <div className="mb-5 flex items-start justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-neutral-100">
                        <Icon size={23} className="text-neutral-700" />
                      </div>

                      <div className="flex items-center gap-1 opacity-100 transition sm:opacity-60 sm:group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={() => openEdit(method)}
                          title="Editar"
                          className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100 hover:text-black"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleToggle(method)}
                          title={method.isActive ? "Desactivar" : "Activar"}
                          className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100 hover:text-black"
                        >
                          <Power size={17} />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold text-neutral-900">
                        {method.name}
                      </h3>

                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          method.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-neutral-100 text-neutral-500"
                        }`}
                      >
                        {method.isActive ? "Activo" : "Inactivo"}
                      </span>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-neutral-100 pt-4">
                      <div>
                        <p className="text-xs text-neutral-400">Comisión</p>
                        <p className="mt-1 text-sm font-semibold text-neutral-800">
                          {formatCommission(method)}
                        </p>
                      </div>

                      {method.commissionType !== "NONE" && (
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-50 text-neutral-500">
                          <Percent size={16} />
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setModalOpen(false);
          }}
        >
          <div className="w-full max-w-md animate-in fade-in zoom-in-95 rounded-3xl bg-white p-6 shadow-2xl duration-200">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h2 className="text-xl font-semibold text-neutral-950">
                  {editing ? "Editar método" : "Nuevo método"}
                </h2>
                <p className="mt-1 text-sm text-neutral-500">
                  Configura la forma de pago y su comisión.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl p-2 text-neutral-400 hover:bg-neutral-100"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-700">
                  Nombre del método
                </label>
                <input
                  autoFocus
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  placeholder="Ej. Yape, Efectivo, Tarjeta..."
                  maxLength={60}
                  required
                  className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm outline-none transition focus:border-neutral-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-700">
                  Tipo de comisión
                </label>
                <select
                  value={form.commissionType}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      commissionType: event.target.value as PaymentMethodInput["commissionType"],
                      commissionValue: 0,
                    })
                  }
                  className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm outline-none focus:border-neutral-500"
                >
                  <option value="NONE">Sin comisión</option>
                  <option value="PERCENTAGE">Porcentaje (%)</option>
                  <option value="FIXED">Monto fijo (S/)</option>
                </select>
              </div>

              {form.commissionType !== "NONE" && (
                <div>
                  <label className="mb-2 block text-sm font-medium text-neutral-700">
                    {form.commissionType === "PERCENTAGE"
                      ? "Porcentaje de comisión"
                      : "Monto fijo de comisión"}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      max={
                        form.commissionType === "PERCENTAGE"
                          ? 100
                          : undefined
                      }
                      step="0.01"
                      value={form.commissionValue}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          commissionValue: Number(event.target.value),
                        })
                      }
                      className="w-full rounded-xl border border-neutral-200 px-4 py-3 pr-12 text-sm outline-none focus:border-neutral-500"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-neutral-400">
                      {form.commissionType === "PERCENTAGE" ? "%" : "S/"}
                    </span>
                  </div>
                </div>
              )}

              {error && (
                <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
                  {error}
                </p>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                  className="flex-1 rounded-xl border border-neutral-200 px-4 py-3 text-sm font-medium hover:bg-neutral-50 disabled:opacity-50"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-neutral-950 px-4 py-3 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-60"
                >
                  {saving && <Loader2 size={16} className="animate-spin" />}
                  {saving
                    ? "Guardando..."
                    : editing
                      ? "Guardar cambios"
                      : "Crear método"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
