import React from "react";

export const LoadingCard: React.FC = () => (
  <div className="rounded-xl bg-neutral-200 dark:bg-neutral-800 animate-pulse p-6 w-full max-w-md mx-auto flex flex-col items-center mb-4">
    <div className="w-14 h-14 rounded-full bg-neutral-300 dark:bg-neutral-700 mb-4" />
    <div className="w-2/3 h-4 rounded bg-neutral-300 dark:bg-neutral-700 mb-2" />
    <div className="w-1/2 h-4 rounded bg-neutral-300 dark:bg-neutral-700 mb-2" />
    <div className="w-3/4 h-4 rounded bg-neutral-300 dark:bg-neutral-700 mb-2" />
  </div>
);
