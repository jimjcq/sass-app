

import {
  X,
  BriefcaseBusiness,
  ShoppingBag,
  MessageCircle,
  Settings,
  LogOut,
  UserCog,
  type LucideIcon,
  Wallet,
} from "lucide-react";

import { NavLink } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { useAuth } from "../../providers/useAuth";
import { useState } from "react";

interface Props {
  open: boolean;
  onClose: () => void;
}

interface MenuOption {
  label: string;
  path: string;
  icon: LucideIcon;
  adminOnly?: boolean;
}

const options: MenuOption[] = [
  {
    label: "Servicios",
    path: "/servicios",
    icon: BriefcaseBusiness,
  },
  {
    label: "Ventas",
    path: "/ventas",
    icon: ShoppingBag,
  },
  {
    label: "WhatsApp",
    path: "/whatsapp",
    icon: MessageCircle,
  },
  {
    label: "Usuarios",
    path: "/usuarios",
    icon: UserCog,
    adminOnly: true,
  },
  {
    label: "Configuración",
    path: "/configuracion",
    icon: Settings,
  },
  {
    label: "Métodos de pago",
    path: "/metodos-pago",
    icon: Wallet,
  },
];

const panelTransition = {
  duration: 0.2,
  ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
};

export default function MobileMoreSheet({ open, onClose }: Props) {
  const { user, tenant, logout } = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogout = async () => {
    try {
      setLoading(true);
      setError("");

      await logout();
      onClose();
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
      setError("No se pudo cerrar la sesión. Inténtalo nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  const visibleOptions = options.filter(
    (item) => !item.adminOnly || user?.role === "ADMIN"
  );

  const initials = user?.name
    ? user.name.charAt(0).toUpperCase()
    : "U";

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 md:hidden">

          {/* FONDO */}
          <motion.button
            type="button"
            aria-label="Cerrar menú"
            onClick={onClose}
            className="absolute inset-0 bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14, ease: "easeOut" }}
          />

          {/* PANEL */}
          <motion.section
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={panelTransition}
            style={{ willChange: "transform" }}
            className="absolute inset-x-0 bottom-0 rounded-t-[28px] bg-white px-5 pb-[calc(env(safe-area-inset-bottom)+24px)] pt-3 shadow-2xl"
          >

            {/* INDICADOR */}
            <div className="flex justify-center pb-5 pt-1">
              <div className="h-1.5 w-12 rounded-full bg-neutral-300" />
            </div>

            {/* ENCABEZADO */}
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-neutral-900">
                  Más opciones
                </h2>

                <p className="mt-1 text-sm text-neutral-500">
                  Herramientas de Agenda
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-neutral-100 p-2.5 text-neutral-700 transition-colors hover:bg-neutral-200 active:scale-95"
                aria-label="Cerrar"
              >
                <X size={20} />
              </button>
            </div>

            {/* PERFIL */}
            <div className="mb-5 flex items-center gap-3 rounded-2xl bg-neutral-50 p-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-sm font-semibold text-white">
                {initials}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-neutral-900">
                  {user?.name || "Usuario"}
                </p>

                <p className="truncate text-xs text-neutral-500">
                  {tenant?.name || "Mi empresa"} ·{" "}
                  {user?.role === "ADMIN" ? "Administrador" : "Usuario"}
                </p>
              </div>

              <div
                className="size-2 shrink-0 rounded-full bg-emerald-500"
                title="Sesión activa"
              />
            </div>

            {/* OPCIONES */}
            <div className="grid grid-cols-2 gap-3">
              {visibleOptions.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex min-h-[76px] items-center gap-3 rounded-2xl border p-4 transition-colors duration-100 active:scale-[0.98] ${
                        isActive
                          ? "border-neutral-900 bg-neutral-900 text-white"
                          : "border-neutral-200 bg-neutral-50 text-neutral-700"
                      }`
                    }
                  >
                    <Icon size={21} />

                    <span className="text-sm font-medium">
                      {item.label}
                    </span>
                  </NavLink>
                );
              })}
            </div>

            {/* ERROR */}
            {error && (
              <p className="mt-4 rounded-xl bg-red-50 px-3 py-2.5 text-sm text-red-600">
                {error}
              </p>
            )}

            {/* CERRAR SESIÓN */}
            <button
              type="button"
              onClick={handleLogout}
              disabled={loading}
              className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-red-100 text-sm font-semibold text-red-600 transition-colors duration-100 hover:bg-red-50 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LogOut size={18} />

              {loading ? "Cerrando sesión..." : "Cerrar sesión"}
            </button>
          </motion.section>
        </div>
      )}
    </AnimatePresence>
  );
}

