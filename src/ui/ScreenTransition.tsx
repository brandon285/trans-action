import { AnimatePresence, motion } from "framer-motion";
import { fade } from "../theme/motion";
import { useLocation } from "react-router-dom";

// Utility: prefers-reduced-motion
function useReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function ScreenTransition({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const reduced = useReducedMotion();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        variants={reduced ? undefined : fade}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={{ duration: reduced ? 0 : 0.25, ease: "easeOut" }}
        style={{ minHeight: "100vh" }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
