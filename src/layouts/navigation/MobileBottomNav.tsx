

import { NavLink, useLocation } from "react-router-dom";
import { motion } from "motion/react";
import {
  House,
  CalendarDays,
  Users,
  Menu,
  ReceiptText,
} from "lucide-react";

interface MobileBottomNavProps {
  onMoreClick: () => void;
  moreOpen: boolean;
}

const items = [
  { label: "Inicio", path: "/", icon: House },
  { label: "Agenda", path: "/agenda", icon: CalendarDays },
  { label: "Clientes", path: "/clientes", icon: Users },
  { label: "Ventas", path: "/ventas", icon: ReceiptText },
];

const morePaths = [
  "/servicios",
  "/metodos-pago",
  "/whatsapp",
  "/configuracion",
  "/usuarios",
];

const indicatorTransition = {
  type: "tween" as const,
  duration: 0.14,
  ease: "easeOut" as const,
};

export default function MobileBottomNav({
  onMoreClick,
  moreOpen,
}: MobileBottomNavProps) {
  const location = useLocation();

  const moreActive =
    moreOpen ||
    morePaths.some((path) => location.pathname.startsWith(path));

  return (
    <nav className="fixed bottom-[calc(env(safe-area-inset-bottom)+10px)] left-4 right-4 z-40 md:hidden">
      <div className="relative flex h-[60px] items-center justify-around rounded-full border border-white/40 bg-white/65 px-1.5 shadow-[0_6px_25px_rgba(0,0,0,0.10)] backdrop-blur-2xl dark:border-white/10 dark:bg-neutral-900/65">

        {items.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className="relative flex h-[48px] min-w-[52px] flex-col items-center justify-center gap-0.5 rounded-full px-2"
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div
                    layoutId="active-nav-pill"
                    className="absolute inset-0 rounded-full bg-neutral-900/[0.07] dark:bg-white/[0.10]"
                    transition={indicatorTransition}
                  />
                )}

                <motion.div
                  animate={{ scale: isActive ? 1.03 : 1 }}
                  transition={{ duration: 0.12, ease: "easeOut" }}
                  className={`relative z-10 ${
                    isActive
                      ? "text-neutral-950 dark:text-white"
                      : "text-neutral-500 dark:text-neutral-400"
                  }`}
                >
                  <Icon
                    size={21}
                    strokeWidth={isActive ? 2.3 : 1.8}
                  />
                </motion.div>

                <span
                  className={`relative z-10 text-[9px] ${
                    isActive
                      ? "font-semibold text-neutral-950 dark:text-white"
                      : "font-medium text-neutral-500 dark:text-neutral-400"
                  }`}
                >
                  {label}
                </span>
              </>
            )}
          </NavLink>
        ))}

        <motion.button
          type="button"
          onClick={onMoreClick}
          whileTap={{ scale: 0.94 }}
          transition={{ duration: 0.1 }}
          className={`relative flex h-[48px] min-w-[52px] flex-col items-center justify-center gap-0.5 rounded-full ${
            moreActive
              ? "text-neutral-950 dark:text-white"
              : "text-neutral-500 dark:text-neutral-400"
          }`}
        >
          {moreActive && (
            <motion.div
              layoutId="active-nav-pill"
              className="absolute inset-0 rounded-full bg-neutral-900/[0.07] dark:bg-white/[0.10]"
              transition={indicatorTransition}
            />
          )}

          <motion.div
            animate={{ rotate: moreOpen ? 90 : 0 }}
            transition={{ duration: 0.13, ease: "easeOut" }}
            className="relative z-10"
          >
            <Menu
              size={21}
              strokeWidth={moreActive ? 2.3 : 1.8}
            />
          </motion.div>

          <span className="relative z-10 text-[9px] font-medium">
            Más
          </span>
        </motion.button>
      </div>
    </nav>
  );
}

