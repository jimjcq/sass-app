

import { NavLink, useLocation } from "react-router-dom";
import { motion } from "motion/react";
import {
  House,
  CalendarDays,
  Users,
  Menu,
} from "lucide-react";

interface MobileBottomNavProps {
  onMoreClick: () => void;
  moreOpen: boolean;
}

const items = [
  { label: "Inicio", path: "/", icon: House },
  { label: "Agenda", path: "/agenda", icon: CalendarDays },
  { label: "Clientes", path: "/clientes", icon: Users },
];

const morePaths = [
  "/servicios",
  "/metodos-pago",
  "/ventas",
  "/whatsapp",
  "/configuracion",
];

export default function MobileBottomNav({
  onMoreClick,
  moreOpen,
}: MobileBottomNavProps) {
  const location = useLocation();

  const moreActive =
    moreOpen || morePaths.some((path) =>
      location.pathname.startsWith(path)
    );

  return (
    <nav className="fixed bottom-[calc(env(safe-area-inset-bottom)+12px)] left-4 right-4 z-40 md:hidden">
      <div className="relative flex h-[68px] items-center justify-around rounded-full border border-white/70 bg-white/80 px-2 shadow-[0_8px_35px_rgba(0,0,0,0.13)] backdrop-blur-2xl">

        {items.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className="relative flex h-[54px] min-w-[65px] flex-col items-center justify-center gap-1 rounded-full px-4"
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div
                    layoutId="active-nav-pill"
                    className="absolute inset-0 rounded-full bg-neutral-900/[0.07]"
                    transition={{
                      type: "spring",
                      stiffness: 380,
                      damping: 30,
                    }}
                  />
                )}

                <motion.div
                  animate={{
                    scale: isActive ? 1.08 : 1,
                    y: isActive ? -1 : 0,
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 400,
                    damping: 18,
                  }}
                  className={`relative z-10 ${
                    isActive ? "text-neutral-950" : "text-neutral-500"
                  }`}
                >
                  <Icon
                    size={23}
                    strokeWidth={isActive ? 2.5 : 1.8}
                  />
                </motion.div>

                <span
                  className={`relative z-10 text-[10px] transition-colors ${
                    isActive
                      ? "font-semibold text-neutral-950"
                      : "font-medium text-neutral-500"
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
          whileTap={{ scale: 0.9 }}
          className={`relative flex h-[54px] min-w-[65px] flex-col items-center justify-center gap-1 rounded-full ${
            moreActive ? "text-neutral-950" : "text-neutral-500"
          }`}
        >
          {moreActive && (
            <motion.div
              layoutId="active-nav-pill"
              className="absolute inset-0 rounded-full bg-neutral-900/[0.07]"
              transition={{
                type: "spring",
                stiffness: 380,
                damping: 30,
              }}
            />
          )}

          <motion.div
            animate={{ rotate: moreOpen ? 90 : 0 }}
            transition={{ duration: 0.2 }}
            className="relative z-10"
          >
            <Menu size={23} strokeWidth={moreActive ? 2.4 : 1.8} />
          </motion.div>

          <span className="relative z-10 text-[10px] font-medium">
            Más
          </span>
        </motion.button>

      </div>
    </nav>
  );
}

