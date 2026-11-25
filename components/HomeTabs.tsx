import Link from "next/link";
import {
  STATUS_LABELS,
  STATUS_PARAM,
  type Status,
} from "@/lib/lists-types";

export default function HomeTabs({ active }: { active: Status | null }) {
  const base = "px-4 py-1.5 text-sm font-medium transition-colors";
  const on = "border-b-2 border-accent text-white";
  const off = "border-b-2 border-transparent text-zinc-400 hover:text-white";
  const tabs: { label: string; href: string; isActive: boolean }[] = [
    { label: "Catálogo", href: "/", isActive: active === null },
    ...(Object.keys(STATUS_LABELS) as Status[]).map((status) => ({
      label: STATUS_LABELS[status],
      href: `/?lista=${STATUS_PARAM[status]}`,
      isActive: active === status,
    })),
  ];

  return (
    <nav className="flex gap-1 border-b border-white/10">
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          scroll={false}
          aria-current={tab.isActive ? "page" : undefined}
          className={`${base} ${tab.isActive ? on : off}`}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
