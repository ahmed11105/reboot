"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, UtensilsCrossed, Droplets, Footprints, Trophy, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", icon: LayoutDashboard, label: "Home" },
  { href: "/meals", icon: UtensilsCrossed, label: "Meals" },
  { href: "/hydration", icon: Droplets, label: "Water" },
  { href: "/movement", icon: Footprints, label: "Move" },
  { href: "/progress", icon: Trophy, label: "XP" },
  { href: "/settings", icon: Settings, label: "Settings" },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex max-w-md items-center justify-around py-2">
        {links.map(({ href, icon: Icon, label }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-col items-center gap-0.5 px-2 py-1 text-xs transition-colors",
                active
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className={cn("h-5 w-5", active && "text-emerald-400")} />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
