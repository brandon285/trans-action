import React, { useState } from "react";

interface SafetyDefaultsBadgeProps {
  disclosure?: boolean;
  link?: string;
}

export const SafetyDefaultsBadge: React.FC<SafetyDefaultsBadgeProps> = ({ disclosure = true, link }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col items-center w-full">
      <span
        className={`inline-block px-3 py-1 rounded-full text-sm font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 cursor-pointer select-none transition-colors duration-150`}
        onClick={disclosure ? () => setOpen((v) => !v) : undefined}
        tabIndex={disclosure ? 0 : -1}
        aria-label="Safety defaults active"
        role="status"
      >
        Safety defaults active
      </span>
      {open && disclosure && (
        <div className="mt-2 text-xs text-neutral-500 dark:text-neutral-400 text-center max-w-xs">
          Your default boundaries and check-ins are enabled.<br />
          You can adjust them anytime.
          {link && (
            <span>
              {' '}
              <a
                href={link}
                className="underline text-pink-600 dark:text-pink-400 hover:text-pink-700 dark:hover:text-pink-300 transition-colors duration-150"
                tabIndex={0}
              >
                Review settings
              </a>
            </span>
          )}
        </div>
      )}
    </div>
  );
};
