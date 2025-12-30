import React from "react";
import { ActionButton } from "./ActionButton";

interface EmptyStateProps {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  variant?: 'neutral' | 'encouraging' | 'gentle';
}

const variantBg: Record<string, string> = {
  neutral: 'bg-neutral-100 dark:bg-neutral-900',
  encouraging: 'bg-[#f3e6ee] dark:bg-[#2a1a2a]',
  gentle: 'bg-[#f8e1e9] dark:bg-[#2a1a2a]',
};

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
  variant = 'neutral',
}) => (
  <div
    className={`flex flex-col items-center justify-center rounded-xl ${variantBg[variant]} py-12 px-6 w-full min-h-[220px]`}
    style={{ minHeight: 220 }}
  >
    <div className="text-lg font-semibold text-[#b8004c] mb-2 text-center dark:text-[#f3e6ee]">{title}</div>
    {description && (
      <div className="text-base text-[#7a294a] mb-4 text-center dark:text-neutral-300 opacity-80">{description}</div>
    )}
    {actionLabel && onAction && (
      <ActionButton variant="secondary" size="md" onClick={onAction}>
        {actionLabel}
      </ActionButton>
    )}
  </div>
);
