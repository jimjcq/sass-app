import { useEffect, useRef } from "react";
import {
  Clock,
  Plus,
  LoaderCircle,
  Search,
  X,
  Sparkles,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import type { Service } from "../../../services/services.service";

interface ServiceCatalogProps {
  services: Service[];
  loading: boolean;
  search: string;
  onSearch: (value: string) => void;
  onAdd: (service: Service) => void;
}

export default function ServiceCatalog({
  services,
  loading,
  search,
  onSearch,
  onAdd,
}: ServiceCatalogProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const isSearching = search.trim().length > 0;

  useEffect(() => {
    // Mantiene el foco disponible al actualizar los resultados.
    if (document.activeElement === inputRef.current) return;
  }, [services]);

  return (
    <div className="space-y-4">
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
          placeholder="Buscar un servicio..."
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
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-neutral-400 transition hover:bg-neutral-200 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-white"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* TÍTULO DE RESULTADOS */}
      <div className="flex min-h-6 items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {isSearching ? (
            <Search size={15} className="text-neutral-500" />
          ) : (
            <Sparkles size={15} className="text-neutral-500" />
          )}

          <h3 className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
            {isSearching ? "Resultados de búsqueda" : "Servicios frecuentes"}
          </h3>
        </div>

        {!loading && (
          <span className="text-xs text-neutral-400">
            {services.length} {services.length === 1 ? "servicio" : "servicios"}
          </span>
        )}
      </div>

      {/* RESULTADOS */}
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex min-h-40 items-center justify-center gap-2 text-sm text-neutral-500"
          >
            <LoaderCircle size={18} className="animate-spin" />
            {isSearching ? "Buscando servicios..." : "Cargando servicios..."}
          </motion.div>
        ) : services.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex min-h-40 flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-200 bg-neutral-50/70 px-4 text-center dark:border-neutral-800 dark:bg-neutral-900/40"
          >
            <div className="mb-3 flex size-11 items-center justify-center rounded-full bg-neutral-100 text-neutral-500 dark:bg-neutral-800">
              {isSearching ? <Search size={20} /> : <Clock size={20} />}
            </div>

            <p className="text-sm font-semibold text-neutral-700 dark:text-neutral-200">
              {isSearching
                ? "No encontramos servicios"
                : "Todavía no hay servicios frecuentes"}
            </p>

            <p className="mt-1 text-xs text-neutral-400">
              {isSearching
                ? "Prueba con otro nombre."
                : "Busca un servicio para agregarlo a la venta."}
            </p>
          </motion.div>
        ) : (
          <motion.div
            key={isSearching ? "search-results" : "frequent-services"}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
            className="grid grid-cols-2 gap-2.5 sm:grid-cols-2 sm:gap-3 xl:grid-cols-3"
          >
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
                  group relative flex min-h-[142px] flex-col
                  rounded-2xl border border-neutral-200
                  bg-white p-3 text-left
                  transition-colors duration-150
                  hover:border-neutral-400 hover:shadow-sm
                  focus-visible:outline-none focus-visible:ring-2
                  focus-visible:ring-neutral-400 focus-visible:ring-offset-2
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

                  <span className="
                    flex size-8 shrink-0 items-center justify-center
                    rounded-xl bg-neutral-100 text-neutral-700
                    transition-colors duration-150
                    group-hover:bg-neutral-900 group-hover:text-white
                    dark:bg-neutral-800 dark:text-neutral-300
                    dark:group-hover:bg-white dark:group-hover:text-neutral-900
                  ">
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
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
