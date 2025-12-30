
import { useTheme } from "../theme/useTheme";
import { AnimatePresence, motion } from "framer-motion";
import { fade, slideUp } from "../theme/motion";
import { useFeatureStore } from "../feature/featureStore";
import { useFeatureGate } from "../feature/useFeatureGate";
import { ErrorBoundary } from "./ErrorBoundary";

export interface ModeOverlayProps {
  open: boolean;
  onClose: () => void;
  step: number;
  children: React.ReactNode[];
}

export function DatingOverlay({ open, onClose, step, children }: ModeOverlayProps) {
  const { colors, spacing, radius, zIndex } = useTheme();
  const features = useFeatureStore((s) => s.features);
  const discoveryEnabled = useFeatureGate(features.discovery);
  const escalationState = features.escalation;
  const escalationEnabled = useFeatureGate(escalationState);
  let escalationMessage = null;
  if (escalationState === "off") {
    escalationMessage = (
      <div style={{ textAlign: "center", padding: "2rem 0", color: colors.onSurface }}>
        <strong>Escalation features are disabled.</strong>
        <div style={{ fontSize: 14, marginTop: 8 }}>
          You cannot schedule dates or meetups in this mode.
        </div>
      </div>
    );
  } else if (escalationState === "limited") {
    escalationMessage = (
      <div style={{ textAlign: "center", padding: "2rem 0", color: colors.onSurface }}>
        <strong>Escalation is limited.</strong>
        <div style={{ fontSize: 14, marginTop: 8 }}>
          Some escalation features may be unavailable.
        </div>
      </div>
    );
  } else if (escalationState === "guided") {
    escalationMessage = (
      <div style={{ textAlign: "center", padding: "2rem 0", color: colors.onSurface }}>
        <strong>Escalation is guided.</strong>
        <div style={{ fontSize: 14, marginTop: 8 }}>
          Please follow the guided steps to escalate.
        </div>
      </div>
    );
  }
  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial="initial"
            animate="animate"
            exit="exit"
            variants={fade}
            transition={{ duration: 0.22, ease: "easeOut" }}
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: "100vw",
              height: "100vh",
              background: "rgba(0,0,0,0.44)",
              zIndex: zIndex.modal,
            }}
            onClick={onClose}
            aria-label="Close overlay"
          />
          {/* Overlay Panel */}
          <ErrorBoundary fallback={<div>Overlay failed to load.</div>}>
            <motion.div
              key="panel"
              initial="initial"
              animate="animate"
              exit="exit"
              variants={slideUp}
              transition={{ duration: 0.24, ease: "easeOut" }}
              style={{
                position: "fixed",
                left: "50%",
                bottom: 0,
                transform: "translateX(-50%)",
                width: "100vw",
                maxWidth: 480,
                background: colors.surface,
                color: colors.onSurface,
                borderTopLeftRadius: radius.lg,
                borderTopRightRadius: radius.lg,
                boxShadow: "0 -4px 24px rgba(0,0,0,0.16)",
                zIndex: zIndex.modal + 1,
                padding: spacing.lg,
                minHeight: 220,
                outline: "none",
                display: "flex",
                flexDirection: "column",
                gap: spacing.lg,
              }}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              onClick={(e: React.MouseEvent) => e.stopPropagation()}
            >
              {!escalationEnabled ? (
                escalationMessage
              ) : discoveryEnabled ? (
                <>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={step}
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 24 }}
                      transition={{ duration: 0.22, ease: "easeOut" }}
                      style={{ width: "100%" }}
                    >
                      {children[step]}
                    </motion.div>
                  </AnimatePresence>
                  <button
                    style={{
                      alignSelf: "flex-end",
                      background: "none",
                      border: "none",
                      color: colors.onSurface,
                      fontSize: 18,
                      padding: spacing.sm,
                      cursor: "pointer",
                      borderRadius: radius.md,
                    }}
                    onClick={onClose}
                    aria-label="Close"
                  >
                    Close
                  </button>
                </>
              ) : (
                <div style={{ textAlign: "center", padding: "2rem 0", color: colors.onSurface }}>
                  <strong>Discovery is currently unavailable.</strong>
                  <div style={{ fontSize: 14, marginTop: 8 }}>
                    This feature is not enabled for your current mode.
                  </div>
                </div>
              )}
            </motion.div>
          </ErrorBoundary>
        </>
      )}
    </AnimatePresence>
  );
// ...existing code...
}
// ...existing code...
// ...existing code...
