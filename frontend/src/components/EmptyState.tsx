import type { ReactNode } from "react";

interface EmptyStateProps {
  titre: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ titre, description, action }: EmptyStateProps) {
  return (
    <div
      role="status"
      className="flex flex-col items-center justify-center gap-4 py-16 text-center"
    >
      <div className="text-5xl" aria-hidden="true">
        📭
      </div>
      <h2 className="text-lg font-semibold text-gray-700">{titre}</h2>
      {description && <p className="max-w-sm text-sm text-gray-500">{description}</p>}
      {action}
    </div>
  );
}
