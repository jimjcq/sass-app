

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
  Plus, Search, Pencil, Trash2, Clock, Tag, Layers3,
  Loader2, X, ChevronDown, Sparkles,
} from "lucide-react";

import {
  getServices,
  getServiceCategories,
  createService,
  updateService,
  deactivateService,
  createServiceCategory,
  updateServiceCategory,
  deactivateServiceCategory,
  type Service,
  type ServiceCategory,
  type ServiceData,
  type CategoryData,
} from "../../services/services.service";

type Tab = "services" | "categories";

const GOLD = "#D4AF37";

const emptyService: ServiceData = {
  name: "",
  description: "",
  categoryId: null,
  price: 0,
  priceMax: null,
  durationMinutes: 30,
  color: GOLD,
  sortOrder: 0,
};

const emptyCategory: CategoryData = {
  name: "",
  color: GOLD,
  sortOrder: 0,
};

const money = (value: string | number) =>
  Number(value).toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default function ServiciosPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [tab, setTab] = useState<Tab>("services");
  const [selectedCategory, setSelectedCategory] = useState<number | "all">("all");
  const [search, setSearch] = useState("");

  const [serviceModal, setServiceModal] = useState(false);
  const [categoryModal, setCategoryModal] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [editingCategory, setEditingCategory] = useState<ServiceCategory | null>(null);

  const [serviceForm, setServiceForm] = useState<ServiceData>(emptyService);
  const [categoryForm, setCategoryForm] = useState<CategoryData>(emptyCategory);

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [serviceData, categoryData] = await Promise.all([
        getServices(),
        getServiceCategories(),
      ]);

      setServices(serviceData);
      setCategories(categoryData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo cargar la información.");
    } finally {
      setLoading(false);
    }
  };

    useEffect(() => {
      let cancelled = false;

      const timer = setTimeout(() => {
        if (!cancelled) {
          void loadData();
        }
      }, 0);

      return () => {
        cancelled = true;
        clearTimeout(timer);
      };
    }, []);

  const activeCategories = useMemo(
    () => categories.filter(category => category.isActive),
    [categories]
  );

  const visibleServices = useMemo(() => {
    const term = search.trim().toLowerCase();

    return services.filter(service => {
      if (!service.isActive) return false;

      const matchesCategory =
        selectedCategory === "all"
          ? true
          : selectedCategory === 0
            ? service.categoryId === null
            : service.categoryId === selectedCategory;

      const matchesSearch =
        !term ||
        service.name.toLowerCase().includes(term) ||
        (service.description ?? "").toLowerCase().includes(term);

      return matchesCategory && matchesSearch;
    });
  }, [services, selectedCategory, search]);

  const openNewService = () => {
    setEditingService(null);
    setServiceForm(emptyService);
    setError("");
    setServiceModal(true);
  };

  const openEditService = (service: Service) => {
    setEditingService(service);
    setServiceForm({
      name: service.name,
      description: service.description ?? "",
      categoryId: service.categoryId,
      price: Number(service.price),
      priceMax: service.priceMax == null ? null : Number(service.priceMax),
      durationMinutes: service.durationMinutes,
      color: service.color ?? GOLD,
      sortOrder: service.sortOrder,
    });
    setError("");
    setServiceModal(true);
  };

  const openNewCategory = () => {
    setEditingCategory(null);
    setCategoryForm(emptyCategory);
    setError("");
    setCategoryModal(true);
  };

  const openEditCategory = (category: ServiceCategory) => {
    setEditingCategory(category);
    setCategoryForm({
      name: category.name,
      color: category.color ?? GOLD,
      sortOrder: category.sortOrder,
    });
    setError("");
    setCategoryModal(true);
  };

  const saveService = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const payload = {
        ...serviceForm,
        name: serviceForm.name.trim(),
        description: serviceForm.description?.trim() || null,
        categoryId: serviceForm.categoryId || null,
        price: Number(serviceForm.price),
        priceMax: serviceForm.priceMax == null || serviceForm.priceMax === 0
          ? null
          : Number(serviceForm.priceMax),
        durationMinutes: Number(serviceForm.durationMinutes),
      };

      if (editingService) {
        await updateService(editingService.id, payload);
      } else {
        await createService(payload);
      }

      setServiceModal(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar el servicio.");
    } finally {
      setSaving(false);
    }
  };

  const saveCategory = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const payload = {
        ...categoryForm,
        name: categoryForm.name.trim(),
      };

      if (editingCategory) {
        await updateServiceCategory(editingCategory.id, payload);
      } else {
        await createServiceCategory(payload);
      }

      setCategoryModal(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar la categoría.");
    } finally {
      setSaving(false);
    }
  };

  const removeService = async (service: Service) => {
    if (!window.confirm(`¿Desactivar el servicio "${service.name}"?`)) return;

    try {
      await deactivateService(service.id);
      setServices(old => old.filter(item => item.id !== service.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo desactivar el servicio.");
    }
  };

  const removeCategory = async (category: ServiceCategory) => {
    const linked = services.filter(
      service => service.categoryId === category.id && service.isActive
    );

    const message = linked.length
      ? `Esta categoría tiene ${linked.length} servicio(s) asociado(s). ¿Desactivarla? Los servicios conservarán su asociación.`
      : `¿Desactivar la categoría "${category.name}"?`;

    if (!window.confirm(message)) return;

    try {
      await deactivateServiceCategory(category.id);
      setCategories(old =>
        old.map(item => item.id === category.id ? { ...item, isActive: false } : item)
      );
      if (selectedCategory === category.id) setSelectedCategory("all");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo desactivar la categoría.");
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 p-5 md:p-8">
      <div className="mx-auto max-w-7xl space-y-7">

        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm text-neutral-400">
              <Layers3 size={15} />
              <span>Configuración del negocio</span>
            </div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-neutral-950">
              Servicios
            </h1>
            <p className="mt-1 text-sm text-neutral-500">
              Organiza tus categorías, precios y duración de servicios.
            </p>
          </div>

          <button
            onClick={tab === "services" ? openNewService : openNewCategory}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-neutral-950 px-4 text-sm font-medium text-white transition hover:bg-neutral-800"
          >
            <Plus size={17} />
            {tab === "services" ? "Nuevo servicio" : "Nueva categoría"}
          </button>
        </header>

        <div className="flex gap-2 border-b border-neutral-200">
          <button
            onClick={() => setTab("services")}
            className={`border-b-2 px-4 py-3 text-sm font-medium ${
              tab === "services"
                ? "border-neutral-950 text-neutral-950"
                : "border-transparent text-neutral-500"
            }`}
          >
            Servicios ({services.filter(s => s.isActive).length})
          </button>
          <button
            onClick={() => setTab("categories")}
            className={`border-b-2 px-4 py-3 text-sm font-medium ${
              tab === "categories"
                ? "border-neutral-950 text-neutral-950"
                : "border-transparent text-neutral-500"
            }`}
          >
            Categorías ({activeCategories.length})
          </button>
        </div>

        {error && !serviceModal && !categoryModal && (
          <div className="rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <Loader2 className="animate-spin text-neutral-400" size={25} />
          </div>
        ) : tab === "services" ? (
          <section className="space-y-5">
            <div className="flex flex-col gap-4">
              <div className="relative max-w-md">
                <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Buscar servicio..."
                  className="h-11 w-full rounded-xl border border-neutral-200 bg-white pl-10 pr-4 text-sm outline-none focus:border-neutral-400"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setSelectedCategory("all")}
                  className={`rounded-full px-4 py-2 text-sm font-medium ${
                    selectedCategory === "all"
                      ? "bg-neutral-950 text-white"
                      : "border border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-100"
                  }`}
                >
                  Todos
                </button>

                {activeCategories.map(category => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium ${
                      selectedCategory === category.id
                        ? "border-neutral-950 bg-neutral-950 text-white"
                        : "border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-100"
                    }`}
                  >
                    <span
                      className="size-2 rounded-full"
                      style={{ backgroundColor: category.color ?? GOLD }}
                    />
                    {category.name}
                  </button>
                ))}

                <button
                  onClick={() => setSelectedCategory(0)}
                  className={`rounded-full px-4 py-2 text-sm font-medium ${
                    selectedCategory === 0
                      ? "bg-neutral-950 text-white"
                      : "border border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-100"
                  }`}
                >
                  Sin categoría
                </button>

                <button
                  onClick={openNewCategory}
                  className="inline-flex items-center gap-1 rounded-full border border-dashed border-neutral-300 px-3 py-2 text-sm text-neutral-500 hover:bg-white"
                >
                  <Plus size={15} /> Categoría
                </button>
              </div>
            </div>

            {visibleServices.length === 0 ? (
              <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-neutral-200 bg-white text-center">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-neutral-100">
                  <Sparkles size={22} className="text-neutral-500" />
                </div>
                <p className="mt-4 font-medium text-neutral-900">No hay servicios para mostrar</p>
                <p className="mt-1 text-sm text-neutral-500">Registra un servicio o cambia el filtro.</p>
                <button onClick={openNewService} className="mt-4 text-sm font-medium text-neutral-900 underline">
                  Crear servicio
                </button>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {visibleServices.map(service => (
                  <article
                    key={service.id}
                    className="group rounded-2xl border border-neutral-200 bg-white p-5 transition hover:border-neutral-300 hover:shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className="size-3 shrink-0 rounded-full"
                          style={{ backgroundColor: service.color ?? GOLD }}
                        />
                        <div className="min-w-0">
                          <h3 className="truncate font-semibold text-neutral-950">{service.name}</h3>
                          <p className="mt-1 text-xs text-neutral-500">
                            {service.category?.name ?? "Sin categoría"}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 gap-1">
                        <button onClick={() => openEditService(service)} title="Editar servicio" className="rounded-lg p-2 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900">
                          <Pencil size={16} />
                        </button>
                        <button onClick={() => void removeService(service)} title="Desactivar servicio" className="rounded-lg p-2 text-neutral-400 hover:bg-red-50 hover:text-red-600">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    {service.description && (
                      <p className="mt-4 line-clamp-2 text-sm text-neutral-500">{service.description}</p>
                    )}

                    <div className="mt-5 flex items-end justify-between border-t border-neutral-100 pt-4">
                      <div>
                        <p className="text-xs text-neutral-400">Precio</p>
                        <p className="mt-1 text-lg font-semibold text-neutral-950">
                          S/ {money(service.price)}
                          {service.priceMax != null && Number(service.priceMax) > 0 &&
                            ` – ${money(service.priceMax)}`}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-100 px-2.5 py-1.5 text-xs text-neutral-600">
                        <Clock size={13} /> {service.durationMinutes} min
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : (
          <section>
            {activeCategories.length === 0 ? (
              <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-neutral-200 bg-white text-center">
                <Tag size={25} className="text-neutral-400" />
                <p className="mt-3 font-medium text-neutral-900">Todavía no tienes categorías</p>
                <p className="mt-1 text-sm text-neutral-500">Crea categorías para organizar tus servicios.</p>
                <button onClick={openNewCategory} className="mt-4 rounded-xl bg-neutral-950 px-4 py-2.5 text-sm text-white">
                  Crear categoría
                </button>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {activeCategories.map(category => {
                  const count = services.filter(
                    service => service.isActive && service.categoryId === category.id
                  ).length;

                  return (
                    <article key={category.id} className="flex items-center justify-between rounded-2xl border border-neutral-200 bg-white p-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="size-10 shrink-0 rounded-xl" style={{ backgroundColor: category.color ?? GOLD }} />
                        <div>
                          <p className="font-medium text-neutral-900">{category.name}</p>
                          <p className="mt-1 text-xs text-neutral-500">{count} servicios activos</p>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => openEditCategory(category)} title="Editar categoría" className="rounded-lg p-2 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900">
                          <Pencil size={16} />
                        </button>
                        <button onClick={() => void removeCategory(category)} title="Desactivar categoría" className="rounded-lg p-2 text-neutral-400 hover:bg-red-50 hover:text-red-600">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </div>

      {serviceModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto overscroll-contain bg-black/40 p-4 [height:100dvh]">
          <div className="my-auto w-full max-w-xl max-h-full overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-neutral-100 p-5">
              <div>
                <h2 className="text-lg font-semibold">{editingService ? "Editar servicio" : "Nuevo servicio"}</h2>
                <p className="mt-1 text-sm text-neutral-500">Configura el precio y duración.</p>
              </div>
              <button onClick={() => setServiceModal(false)} className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100"><X size={20} /></button>
            </div>

            <form onSubmit={saveService} className="space-y-4 p-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium">Nombre *</label>
                <input required minLength={2} maxLength={120} value={serviceForm.name} onChange={e => setServiceForm({ ...serviceForm, name: e.target.value })} placeholder="Ej. Nanoblading" className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-neutral-400" />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium">Descripción</label>
                <textarea rows={2} value={serviceForm.description ?? ""} onChange={e => setServiceForm({ ...serviceForm, description: e.target.value })} placeholder="Descripción breve del servicio" className="w-full rounded-xl border border-neutral-200 p-3 text-sm outline-none focus:border-neutral-400" />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium">Categoría</label>
                <div className="relative">
                  <select value={serviceForm.categoryId ?? ""} onChange={e => setServiceForm({ ...serviceForm, categoryId: e.target.value ? Number(e.target.value) : null })} className="h-11 w-full appearance-none rounded-xl border border-neutral-200 bg-white px-3 pr-9 text-sm outline-none focus:border-neutral-400">
                    <option value="">Sin categoría</option>
                    {activeCategories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
                  </select>
                  <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                </div>
                <button type="button" onClick={() => { setServiceModal(false); openNewCategory(); }} className="mt-2 text-xs font-medium text-neutral-600 underline">
                  + Crear categoría
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-sm font-medium">Precio desde (S/) *</label>
                  <input required type="number" min="0" step="0.01" value={serviceForm.price} onChange={e => setServiceForm({ ...serviceForm, price: Number(e.target.value) })} className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-neutral-400" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium">Precio hasta (S/)</label>
                  <input type="number" min="0" step="0.01" value={serviceForm.priceMax ?? ""} onChange={e => setServiceForm({ ...serviceForm, priceMax: e.target.value === "" ? null : Number(e.target.value) })} placeholder="Opcional" className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-neutral-400" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-sm font-medium">Duración (minutos) *</label>
                  <input required type="number" min="1" step="1" value={serviceForm.durationMinutes} onChange={e => setServiceForm({ ...serviceForm, durationMinutes: Number(e.target.value) })} className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-neutral-400" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium">Color en agenda</label>
                  <div className="flex h-11 items-center gap-3 rounded-xl border border-neutral-200 px-3">
                    <input type="color" value={serviceForm.color ?? GOLD} onChange={e => setServiceForm({ ...serviceForm, color: e.target.value })} className="size-7 cursor-pointer border-0 bg-transparent" />
                    <span className="text-xs text-neutral-500">{serviceForm.color ?? GOLD}</span>
                  </div>
                </div>
              </div>

              {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}

              <div className="flex justify-end gap-3 border-t border-neutral-100 pt-4">
                <button type="button" onClick={() => setServiceModal(false)} className="h-11 rounded-xl border border-neutral-200 px-4 text-sm">Cancelar</button>
                <button disabled={saving} className="inline-flex h-11 items-center gap-2 rounded-xl bg-neutral-950 px-5 text-sm font-medium text-white disabled:opacity-60">
                  {saving && <Loader2 size={16} className="animate-spin" />}
                  {editingService ? "Guardar cambios" : "Crear servicio"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {categoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-neutral-100 p-5">
              <div>
                <h2 className="text-lg font-semibold">{editingCategory ? "Editar categoría" : "Nueva categoría"}</h2>
                <p className="mt-1 text-sm text-neutral-500">Organiza tus servicios.</p>
              </div>
              <button onClick={() => setCategoryModal(false)} className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100"><X size={20} /></button>
            </div>

            <form onSubmit={saveCategory} className="space-y-4 p-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium">Nombre *</label>
                <input required minLength={2} maxLength={100} value={categoryForm.name} onChange={e => setCategoryForm({ ...categoryForm, name: e.target.value })} placeholder="Ej. Cejas" className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-neutral-400" />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium">Color de categoría</label>
                <div className="flex h-12 items-center gap-3 rounded-xl border border-neutral-200 px-3">
                  <input type="color" value={categoryForm.color ?? GOLD} onChange={e => setCategoryForm({ ...categoryForm, color: e.target.value })} className="size-8 cursor-pointer border-0 bg-transparent" />
                  <span className="text-sm text-neutral-500">{categoryForm.color ?? GOLD}</span>
                </div>
              </div>

              {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}

              <div className="flex justify-end gap-3 border-t border-neutral-100 pt-4">
                <button type="button" onClick={() => setCategoryModal(false)} className="h-11 rounded-xl border border-neutral-200 px-4 text-sm">Cancelar</button>
                <button disabled={saving} className="inline-flex h-11 items-center gap-2 rounded-xl bg-neutral-950 px-5 text-sm font-medium text-white disabled:opacity-60">
                  {saving && <Loader2 size={16} className="animate-spin" />}
                  {editingCategory ? "Guardar cambios" : "Crear categoría"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
