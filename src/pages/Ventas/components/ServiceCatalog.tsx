import { useEffect, useRef } from "react";
import {
  Clock,
  Plus,
  LoaderCircle,
  Search,
  X,
  Sparkles,
  Layers3,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import type { Service } from "../../../services/services.service";

interface ServiceCatalogProps {
  services: Service[];
  catalogServices: Service[];
  searchResults: Service[];

  loading: boolean;
  loadingCatalog: boolean;
  loadingMoreCatalog: boolean;
  hasMoreCatalog: boolean;

  search: string;
  onSearch: (value: string) => void;
  onAdd: (service: Service) => void;
  onLoadMore: () => void;
}

interface ServiceCardsProps {
  services: Service[];
  onAdd: (service: Service) => void;
}

function ServiceCards({ services, onAdd }: ServiceCardsProps) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-3">
      {services.map((service, index) => (
        <motion.button
          key={service.id}
          type="button"
          onClick={() => onAdd(service)}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.18,
            delay: Math.min(index * 0.02, 0.12),
          }}
          whileTap={{ scale: 0.98 }}
          className="
            group relative flex min-h-[142px] flex-col
            rounded-2xl border border-neutral-200
            bg-white p-3 text-left transition
            hover:border-neutral-400 hover:shadow-sm
            focus-visible:outline-none focus-visible:ring-2
            focus-visible:ring-neutral-400
            dark:border-neutral-800 dark:bg-neutral-900
            dark:hover:border-neutral-600
          "
        >
          <div className="flex w-full items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="line-clamp-2 text-sm font-semibold leading-snug text-neutral-900 dark:text-white sm:text-[15px]">
                {service.name}
              </p>

              {service.category && (
                <p className="mt-1 truncate text-[11px] text-neutral-400">
                  {service.category.name}
                </p>
              )}
            </div>

            <span
              className="
                flex size-8 shrink-0 items-center justify-center
                rounded-xl bg-neutral-100 text-neutral-700
                transition-colors
                group-hover:bg-neutral-900 group-hover:text-white
                dark:bg-neutral-800 dark:text-neutral-300
                dark:group-hover:bg-white dark:group-hover:text-neutral-900
              "
            >
              <Plus size={17} strokeWidth={2.2} />
            </span>
          </div>

          <div className="mt-auto pt-4">
            <div className="flex items-center gap-1 text-[11px] text-neutral-400">
              <Clock size={12} />
              <span>{service.durationMinutes} min</span>
            </div>

            <p className="mt-1.5 text-base font-bold tracking-tight text-neutral-900 dark:text-white sm:text-lg">
              S/ {Number(service.price).toFixed(2)}

              {service.priceMax != null &&
                Number(service.priceMax) !== Number(service.price) && (
                  <span className="ml-1 text-xs font-medium text-neutral-500">
                    – {Number(service.priceMax).toFixed(2)}
                  </span>
                )}
            </p>
          </div>
        </motion.button>
      ))}
    </div>
  );
}

export default function ServiceCatalog({
  services,
  catalogServices,
  searchResults,
  loading,
  loadingCatalog,
  loadingMoreCatalog,
  hasMoreCatalog,
  search,
  onSearch,
  onAdd,
  onLoadMore,
}: ServiceCatalogProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const isSearching = search.trim().length > 0;

  // Cargar más al acercarse al final del catálogo.
  useEffect(() => {
    const element = sentinelRef.current;

    if (!element || isSearching || !hasMoreCatalog) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onLoadMore();
        }
      },
      { rootMargin: "200px" }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [isSearching, hasMoreCatalog, onLoadMore]);

  return (
    <div className="space-y-5">
      {/* BUSCADOR */}
      <div className="relative">
        <Search
          size={18}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
        />

        <input
          ref={inputRef}
          type="search"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Buscar cualquier servicio..."
          className="
            h-12 w-full rounded-xl border border-neutral-200
            bg-neutral-50 pl-11 pr-11 text-sm text-neutral-900
            outline-none transition placeholder:text-neutral-400
            focus:border-neutral-400 focus:bg-white
            focus:ring-2 focus:ring-neutral-100
            dark:border-neutral-800 dark:bg-neutral-950
            dark:text-white dark:focus:border-neutral-600
          "
        />

        {search && (
          <button
            type="button"
            onClick={() => {
              onSearch("");
              inputRef.current?.focus();
            }}
            aria-label="Limpiar búsqueda"
            className="
              absolute right-3 top-1/2 -translate-y-1/2
              rounded-lg p-1.5 text-neutral-400 transition
              hover:bg-neutral-200 hover:text-neutral-900
              dark:hover:bg-neutral-800 dark:hover:text-white
            "
          >
            <X size={16} />
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {isSearching ? (
          <motion.section
            key="search"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Search size={16} className="text-neutral-500" />
                <h3 className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                  Resultados de búsqueda
                </h3>
              </div>

              {!loading && (
                <span className="text-xs text-neutral-400">
                  {searchResults.length} resultados
                </span>
              )}
            </div>

            {loading ? (
              <div className="flex min-h-36 items-center justify-center gap-2 text-sm text-neutral-500">
                <LoaderCircle size={18} className="animate-spin" />
                Buscando servicios...
              </div>
            ) : searchResults.length > 0 ? (
              <ServiceCards services={searchResults} onAdd={onAdd} />
            ) : (
              <EmptyServices
                icon="search"
                title="No encontramos servicios"
                description="Prueba con otro nombre o categoría."
              />
            )}
          </motion.section>
        ) : (
          <motion.div
            key="catalog"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="space-y-6"
          >
            {/* SERVICIOS FRECUENTES */}
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles size={17} className="text-neutral-500" />
                  <h3 className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                    Más solicitados
                  </h3>
                </div>

                <span className="text-xs text-neutral-400">
                  {services.length} servicios
                </span>
              </div>

              {loading ? (
                <div className="flex min-h-32 items-center justify-center gap-2 text-sm text-neutral-500">
                  <LoaderCircle size={18} className="animate-spin" />
                  Cargando destacados...
                </div>
              ) : services.length > 0 ? (
                <ServiceCards services={services} onAdd={onAdd} />
              ) : (
                <EmptyServices
                  icon="clock"
                  title="No hay servicios disponibles"
                  description="Registra servicios activos para comenzar."
                />
              )}
            </section>

            {/* CATÁLOGO COMPLETO */}
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Layers3 size={17} className="text-neutral-500" />
                  <h3 className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                    Todos los servicios
                  </h3>
                </div>

                <span className="text-xs text-neutral-400">
                  Catálogo completo
                </span>
              </div>

              {loadingCatalog && catalogServices.length === 0 ? (
                <div className="flex min-h-32 items-center justify-center gap-2 text-sm text-neutral-500">
                  <LoaderCircle size={18} className="animate-spin" />
                  Cargando catálogo...
                </div>
              ) : catalogServices.length > 0 ? (
                <>
                  <ServiceCards
                    services={catalogServices}
                    onAdd={onAdd}
                  />

                  <div
                    ref={sentinelRef}
                    className="flex min-h-12 items-center justify-center"
                  >
                    {loadingMoreCatalog && (
                      <div className="flex items-center gap-2 text-xs text-neutral-500">
                        <LoaderCircle size={15} className="animate-spin" />
                        Cargando más servicios...
                      </div>
                    )}

                    {!hasMoreCatalog && (
                      <p className="text-xs text-neutral-400">
                        Has llegado al final del catálogo.
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <EmptyServices
                  icon="clock"
                  title="Todavía no hay servicios"
                  description="Los servicios activos aparecerán aquí."
                />
              )}
            </section>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function EmptyServices({
  icon,
  title,
  description,
}: {
  icon: "search" | "clock";
  title: string;
  description: string;
}) {
  return (
    <div className="
      flex min-h-32 flex-col items-center justify-center
      rounded-2xl border border-dashed border-neutral-200
      bg-neutral-50/70 px-4 py-6 text-center
      dark:border-neutral-800 dark:bg-neutral-900/40
    ">
      <div className="mb-2 flex size-10 items-center justify-center rounded-full bg-neutral-100 text-neutral-500 dark:bg-neutral-800">
        {icon === "search" ? <Search size={19} /> : <Clock size={19} />}
      </div>

      <p className="text-sm font-semibold text-neutral-700 dark:text-neutral-200">
        {title}
      </p>

      <p className="mt-1 text-xs text-neutral-400">
        {description}
      </p>
    </div>
  );
}
