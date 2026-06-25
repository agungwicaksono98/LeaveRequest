import { InboxIcon } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export function EmptyState({ title, description, icon, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-16">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/5 text-gray-500">
        {icon || <InboxIcon className="h-7 w-7" />}
      </div>
      <h3 className="mt-4 text-base font-semibold text-gray-300">{title}</h3>
      <p className="mt-1 text-center text-sm text-gray-500">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
