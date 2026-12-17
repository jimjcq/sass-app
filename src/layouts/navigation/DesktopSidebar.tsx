

import { useState } from "react";
import {
  House,
  CalendarDays,
  Users,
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
import { motion } from "motion/react";
import { useAuth } from "../../providers/useAuth";

interface NavigationItem {
  label: string;
  path: string;
  icon: LucideIcon;
  adminOnly?: boolean;
}

const navigation: NavigationItem[] = [
  { label: "Inicio", path: "/", icon: House },
  { label: "Agenda", path: "/agenda", icon: CalendarDays },
  { label: "Clientes", path: "/clientes", icon: Users },
  { label: "Servicios", path: "/servicios", icon: BriefcaseBusiness },
  { label: "Métodos de pago", path: "/metodos-pago", icon: Wallet },
  { label: "Ventas", path: "/ventas", icon: ShoppingBag },
  { label: "WhatsApp", path: "/whatsapp", icon: MessageCircle },

  // Solo ADMIN
  {
    label: "Usuarios",
    path: "/usuarios",
    icon: UserCog,
    adminOnly: true,
  },
];

export default function DesktopSidebar() {
  const { user, tenant, logout } = useAuth();

  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      setLogoutError("");

      await logout();
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
      setLogoutError("No se pudo cerrar la sesión.");
    } finally {
      setLoggingOut(false);
    }
  };

  const initials = user?.name
    ? user.name.charAt(0).toUpperCase()
    : "U";

  // Filtrar opciones según el rol
  const visibleNavigation = navigation.filter(
    (item) => !item.adminOnly || user?.role === "ADMIN"
  );

  return (
    <motion.aside
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.12 }}
      className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-neutral-200/80 bg-white md:flex"
    >
      {/* LOGO */}
      <div className="flex h-16 items-center gap-3 border-b border-neutral-200/80 px-6">
        <div className="flex size-9 items-center justify-center rounded-xl bg-neutral-900 text-white shadow-sm">
          <BriefcaseBusiness size={19} />
        </div>

        <span className="text-lg font-bold tracking-tight text-neutral-900">
          Agenda
        </span>
      </div>

      {/* NAVEGACIÓN */}
      <nav className="flex-1 space-y-1 overflow-y-auto p-4">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-neutral-400">
          Menú principal
        </p>

        {visibleNavigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className="group relative flex items-center gap-3 overflow-hidden rounded-xl px-3 py-3 text-sm font-medium"
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.div
                      layoutId="desktop-active-nav"
                      className="absolute inset-0 rounded-xl bg-neutral-900"
                      transition={{ duration: 0.15 }}
                    />
                  )}

                  <span
                    className={`relative z-10 ${
                      isActive
                        ? "text-white"
                        : "text-neutral-500 group-hover:text-neutral-900"
                    }`}
                  >
                    <Icon
                      size={19}
                      strokeWidth={isActive ? 2.4 : 1.9}
                    />
                  </span>

                  <span
                    className={`relative z-10 transition-colors duration-100 ${
                      isActive
                        ? "text-white"
                        : "text-neutral-600 group-hover:text-neutral-950"
                    }`}
                  >
                    {item.label}
                  </span>

                  {isActive && (
                    <motion.div
                      layoutId="desktop-active-dot"
                      className="relative z-10 ml-auto size-1.5 rounded-full bg-white"
                    />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* PARTE INFERIOR */}
      <div className="border-t border-neutral-200/80 p-4">

        {/* CONFIGURACIÓN */}
        <NavLink
          to="/configuracion"
          className="group relative flex items-center gap-3 overflow-hidden rounded-xl px-3 py-3 text-sm font-medium"
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <motion.div
                  layoutId="desktop-active-nav"
                  className="absolute inset-0 rounded-xl bg-neutral-900"
                  transition={{ duration: 0.15 }}
                />
              )}

              <span
                className={`relative z-10 ${
                  isActive
                    ? "text-white"
                    : "text-neutral-500 group-hover:text-neutral-900"
                }`}
              >
                <Settings size={19} />
              </span>

              <span
                className={`relative z-10 ${
                  isActive
                    ? "text-white"
                    : "text-neutral-600 group-hover:text-neutral-950"
                }`}
              >
                Configuración
              </span>
            </>
          )}
        </NavLink>

        {/* PERFIL */}
        <div className="mt-3 flex items-center gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-sm font-semibold text-white">
            {initials}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-neutral-900">
              {user?.name || "Usuario"}
            </p>

            <p className="truncate text-xs text-neutral-500">
              {tenant?.name || "Mi empresa"}
            </p>
          </div>

          <div
            className="size-2 shrink-0 rounded-full bg-emerald-500"
            title="Sesión activa"
          />
        </div>

        {/* ROL */}
        <p className="px-3 pt-2 text-xs text-neutral-400">
          {user?.role === "ADMIN" ? "Administrador" : "Usuario"}
        </p>

        {/* ERROR */}
        {logoutError && (
          <p className="px-2 pt-2 text-xs text-red-600">
            {logoutError}
          </p>
        )}

        {/* CERRAR SESIÓN */}
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-neutral-500 transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <LogOut size={19} />

          {loggingOut ? "Cerrando sesión..." : "Cerrar sesión"}
        </button>
      </div>
    </motion.aside>
  );
}

