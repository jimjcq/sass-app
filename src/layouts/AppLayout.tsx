

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Outlet, useLocation } from "react-router-dom";

import DesktopSidebar from "./navigation/DesktopSidebar";
import MobileBottomNav from "./navigation/MobileBottomNav";
import MobileMoreSheet from "./navigation/MobileMoreSheet";

export default function AppLayout() {
  const [moreOpen, setMoreOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen min-w-0 w-full bg-neutral-50">
      <DesktopSidebar />

      <main className="min-h-screen min-w-0 w-full pb-28 md:ml-64 md:w-[calc(100%-16rem)] md:pb-0">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12, ease: "linear" }}
            className="min-w-0 w-full"
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      <MobileBottomNav
        onMoreClick={() => setMoreOpen(true)}
        moreOpen={moreOpen}
      />

      <MobileMoreSheet
        open={moreOpen}
        onClose={() => setMoreOpen(false)}
      />
    </div>
  );
}

