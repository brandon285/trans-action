import React from "react";

export const LoadingProfile: React.FC = () => (
  <div className="rounded-2xl bg-neutral-200 dark:bg-neutral-800 animate-pulse p-8 w-full max-w-lg mx-auto flex flex-col items-center" style={{ minHeight: 340 }}>
    <div className="w-24 h-24 rounded-full bg-neutral-300 dark:bg-neutral-700 mb-6" />
    <div className="w-32 h-5 rounded bg-neutral-300 dark:bg-neutral-700 mb-2" />
    <div className="w-20 h-4 rounded bg-neutral-300 dark:bg-neutral-700 mb-4" />
    <div className="w-3/4 h-4 rounded bg-neutral-300 dark:bg-neutral-700 mb-2" />
    <div className="w-2/3 h-4 rounded bg-neutral-300 dark:bg-neutral-700 mb-2" />
    <div className="w-1/2 h-4 rounded bg-neutral-300 dark:bg-neutral-700 mb-4" />
    <div className="flex gap-4 w-full justify-center mt-4">
      <div className="w-24 h-10 rounded-lg bg-neutral-300 dark:bg-neutral-700" />
      <div className="w-24 h-10 rounded-lg bg-neutral-300 dark:bg-neutral-700" />
    </div>
  </div>
);
