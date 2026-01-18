import { ActionButton } from "../components/ui/ActionButton";
import { useTheme } from "../theme/useTheme";

export function InteractionButtons({ disabled, onInteract }: { disabled?: boolean; onInteract: (action: 'explore'|'pass'|'reflect') => void }) {
  const { spacing } = useTheme();
  return (
    <div style={{ display: 'flex', gap: spacing.md, justifyContent: 'center', marginTop: 8 }}>
      <ActionButton variant="ghost" size="md" onClick={() => onInteract('pass')} disabled={disabled}>Not Right Now</ActionButton>
      <ActionButton variant="primary" size="md" onClick={() => onInteract('explore')} disabled={disabled}>Open to Explore</ActionButton>
      <ActionButton variant="secondary" size="md" onClick={() => onInteract('reflect')} disabled={disabled}>Reflect</ActionButton>
    </div>
  );
}

export function DailyReflection({ savedReflection, onReflect }: { savedReflection?: string | null; onReflect?: () => void }) {
  return (
    <div style={{ margin: '24px 0 0 0', padding: 16, background: 'rgba(255,255,255,0.04)', borderRadius: 8, textAlign: 'center' }}>
      <div style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 500, marginBottom: 6, lineHeight: 1.5 }}>
        Daily Reflection
      </div>
      {savedReflection ? (
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', opacity: 0.8, lineHeight: 1.6 }}>{savedReflection}</div>
      ) : (
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', opacity: 0.8, lineHeight: 1.6 }}>
          "Notice how your energy shifts when you allow yourself to move at your own pace."
        </div>
      )}
      {onReflect && (
        <div style={{ marginTop: 8 }}><button onClick={onReflect}>Write a reflection</button></div>
      )}
    </div>
  );
}
