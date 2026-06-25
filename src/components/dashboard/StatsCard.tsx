import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  gradient: string;
  iconColor: string;
}

export function StatsCard({ title, value, icon: Icon, gradient, iconColor }: StatsCardProps) {
  return (
    <div className="group relative overflow-hidden rounded-xl border border-white/10 bg-gray-900/50 p-6 transition-all duration-300 hover:border-white/20 hover:shadow-lg hover:shadow-violet-500/5">
      {/* Gradient background accent */}
      <div
        className={`absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-20 blur-2xl transition-opacity duration-300 group-hover:opacity-30 ${gradient}`}
      />

      <div className="relative flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-400">{title}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-white">
            {value}
          </p>
        </div>
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl bg-white/5 ${iconColor}`}
        >
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
}
