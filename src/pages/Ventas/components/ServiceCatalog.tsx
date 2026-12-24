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
  frequentServices: Service[];
  searchResults: Service[];
  catalogServices: Service[];

  loadingFrequent: boolean;
  loadingSearch: boolean;
  loadingCatalog: boolean;
  loadingMoreCatalog: boolean;

  search: string;

  hasMoreCatalog: boolean;

  onSearch: (value: string) => void;
  onAdd: (service: Service) => void;
  onLoadMoreCatalog: () => void;
}

export default function ServiceCatalog({
  frequentServices,
  searchResults,
  catalogServices,
  loadingFrequent,
  loadingSearch,
  loadingCatalog,
  loadingMoreCatalog,
  search,
  hasMoreCatalog,
  onSearch,
  onAdd,
  onLoadMoreCatalog,
}: ServiceCatalogProps) {
  const isSearching = search.trim().length > 0;

  return (
    <div className="space-y-6">

      {/* BUSCADOR */}
      <div className="relative">
        <Search
          size={18}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
        />

        <input
          type="search"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Buscar cualquier servicio..."
          className="
            h-12 w-full rounded-xl border border-neutral-200
            bg-neutral-50 pl-11 pr-11 text-sm text-neutral-900
            outline-none transition
            placeholder:text-neutral-400
            focus:border-neutral-400 focus:bg-white
            focus:ring-2 focus:ring-neutral-100
            dark:border-neutral-800 dark:bg-neutral-950
            dark:text-white dark:focus:border-neutral-600
          "
        />

        {search && (
          <button
            type="button"
            onClick={() => onSearch("")}
            aria-label="Limpiar búsqueda"
            className="
              absolute right-3 top-1/2 -translate-y-1/2
              rounded-lg p-1.5 text-neutral-400
              transition hover:bg-neutral-200 hover:text-neutral-900
              dark:hover:bg-neutral-800 dark:hover:text-white
            "
          >
            <X size={16} />
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">

        {/* RESULTADOS DE BÚSQUEDA */}
        {isSearching ? (
          <motion.div
            key="search"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="space-y-4"
          >
            <SectionTitle
              icon={<Search size={17} />}
              title="Resultados de búsqueda"
              count={searchResults.length}
            />

            {loadingSearch ? (
              <LoadingState text="Buscando servicios..." />
            ) : searchResults.length === 0 ? (
              <EmptyState
                icon={<Search size={20} />}
                title="No encontramos servicios"
                description="Prueba con otro nombre."
              />
            ) : (
              <ServiceCards
                services={searchResults}
                onAdd={onAdd}
              />
            )}
          </motion.div>
        ) : (

          /* CATÁLOGO NORMAL */
          <motion.div
            key="catalog"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="space-y-7"
          >

            {/* MÁS SOLICITADOS */}
            <section className="space-y-3">
              <SectionTitle
                icon={<Sparkles size={18} />}
                title="Más solicitados"
                count={frequentServices.length}
              />

              {loadingFrequent ? (
                <LoadingState text="Cargando servicios..." />
              ) : frequentServices.length === 0 ? (
                <EmptyState
                  icon={<Clock size={20} />}
                  title="Todavía no hay servicios frecuentes"
                  description="Aquí aparecerán los servicios más solicitados."
                />
              ) : (
                <ServiceCards
                  services={frequentServices}
                  onAdd={onAdd}
                />
              )}
            </section>

            {/* TODOS LOS SERVICIOS */}
            <section className="space-y-3">

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Layers3
                    size={18}
                    className="text-neutral-500"
                  />

                  <h3 className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                    Todos los servicios
                  </h3>
                </div>

                <span className="text-xs text-neutral-400">
                  Catálogo completo
                </span>
              </div>

              {loadingCatalog && catalogServices.length === 0 ? (
                <LoadingState text="Cargando catálogo..." />
              ) : catalogServices.length === 0 ? (
                <EmptyState
                  icon={<Layers3 size={20} />}
                  title="No hay servicios registrados"
                  description="Los servicios disponibles aparecerán aquí."
                />
              ) : (
                <>
                  <ServiceList
                    services={catalogServices}
                    onAdd={onAdd}
                  />

                  {hasMoreCatalog && (
                    <div className="flex justify-center pt-2">
                      <button
                        type="button"
                        onClick={onLoadMoreCatalog}
                        disabled={loadingMoreCatalog}
                        className="
                          flex items-center gap-2 rounded-xl
                          px-4 py-2.5 text-xs font-medium
                          text-neutral-500 transition
                          hover:bg-neutral-100 hover:text-neutral-900
                          disabled:opacity-50
                          dark:hover:bg-neutral-800 dark:hover:text-white
                        "
                      >
                        {loadingMoreCatalog ? (
                          <>
                            <LoaderCircle
                              size={15}
                              className="animate-spin"
                            />
                            Cargando...
                          </>
                        ) : (
                          "Cargar más servicios"
                        )}
                      </button>
                    </div>
                  )}

                  {!hasMoreCatalog && (
                    <p className="py-3 text-center text-xs text-neutral-400">
                      Has llegado al final del catálogo.
                    </p>
                  )}
                </>
              )}
            </section>

          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* -----------------------------------------
   TARJETAS GRANDES: FRECUENTES Y BÚSQUEDA
----------------------------------------- */

function ServiceCards({
  services,
  onAdd,
}: {
  services: Service[];
  onAdd: (service: Service) => void;
}) {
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
            delay: Math.min(index * 0.025, 0.12),
          }}
          whileTap={{ scale: 0.98 }}
          className="
            group flex min-h-[142px] flex-col
            rounded-2xl border border-neutral-200
            bg-white p-3 text-left
            transition hover:border-neutral-400 hover:shadow-sm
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
                transition group-hover:bg-neutral-900
                group-hover:text-white
                dark:bg-neutral-800 dark:text-neutral-300
                dark:group-hover:bg-white dark:group-hover:text-neutral-900
              "
            >
              <Plus size={17} />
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

/* -----------------------------------------
   LISTA COMPACTA: TODOS LOS SERVICIOS
----------------------------------------- */

function ServiceList({
  services,
  onAdd,
}: {
  services: Service[];
  onAdd: (service: Service) => void;
}) {
  return (
    <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
      {services.map((service) => (
        <div
          key={service.id}
          className="
            flex min-h-[68px] items-center gap-3
            py-3 transition-colors
            hover:bg-neutral-50 dark:hover:bg-neutral-800/40
          "
        >
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-neutral-800 dark:text-neutral-100">
              {service.name}
            </p>

            <div className="mt-1 flex items-center gap-2 text-xs text-neutral-400">
              {service.category && (
                <span className="truncate">
                  {service.category.name}
                </span>
              )}

              {service.category && <span>·</span>}

              <span className="flex shrink-0 items-center gap-1">
                <Clock size={11} />
                {service.durationMinutes} min
              </span>
            </div>
          </div>

          <div className="shrink-0 text-right">
            <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
              S/ {Number(service.price).toFixed(2)}
            </p>

            {service.priceMax != null &&
              Number(service.priceMax) !== Number(service.price) && (
                <p className="text-[10px] text-neutral-400">
                  Hasta S/ {Number(service.priceMax).toFixed(2)}
                </p>
              )}
          </div>

          <button
            type="button"
            onClick={() => onAdd(service)}
            aria-label={`Agregar ${service.name}`}
            className="
              flex size-9 shrink-0 items-center justify-center
              rounded-xl bg-neutral-100 text-neutral-700
              transition hover:bg-neutral-900 hover:text-white
              active:scale-95
              dark:bg-neutral-800 dark:text-neutral-200
              dark:hover:bg-white dark:hover:text-neutral-900
            "
          >
            <Plus size={17} />
          </button>
        </div>
      ))}
    </div>
  );
}

/* -----------------------------------------
   COMPONENTES AUXILIARES
----------------------------------------- */

function SectionTitle({
  icon,
  title,
  count,
}: {
  icon: React.ReactNode;
  title: string;
  count: number;
}) {
  return (
    <div className="flex min-h-6 items-center justify-between gap-2">
      <div className="flex items-center gap-2 text-neutral-500">
        {icon}

        <h3 className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
          {title}
        </h3>
      </div>

      <span className="text-xs text-neutral-400">
        {count} {count === 1 ? "servicio" : "servicios"}
      </span>
    </div>
  );
}

function LoadingState({ text }: { text: string }) {
  return (
    <div className="flex min-h-28 items-center justify-center gap-2 text-sm text-neutral-500">
      <LoaderCircle size={17} className="animate-spin" />
      {text}
    </div>
  );
}

function EmptyState({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-32 flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-200 bg-neutral-50/70 px-4 text-center dark:border-neutral-800 dark:bg-neutral-900/40">
      <div className="mb-2 flex size-10 items-center justify-center rounded-full bg-neutral-100 text-neutral-500 dark:bg-neutral-800">
        {icon}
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
