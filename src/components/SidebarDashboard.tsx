"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Show, UserButton } from "@clerk/nextjs";
import {
  ChartNoAxesCombined,
  CircleUser,
  Handshake,
  ListChecks,
  Menu,
  NotebookText,
  Settings,
  X,
} from "lucide-react";
import { useRef, useState } from "react";

const NAVIGATION = [
  { href: "/dashboard/resumen", title: "Resumen", icon: ChartNoAxesCombined },
  { href: "/dashboard/items", title: "Ítems", icon: ListChecks },
  {
    href: "/dashboard/cuentas-cobro",
    title: "Cuentas de cobro",
    icon: NotebookText,
  },
  { href: "/dashboard/directorio", title: "Directorio", icon: Handshake },
  { href: "/dashboard/config", title: "Configuración", icon: Settings },
];

function NavigationLinks({
  pathname,
  onNavigate,
  settingsOnly = false,
}: {
  pathname: string;
  onNavigate?: () => void;
  settingsOnly?: boolean;
}) {
  return (
    <ul className="space-y-1">
      {NAVIGATION.filter(
        (item) => !settingsOnly || item.href === "/dashboard/config",
      ).map(({ href, title, icon: Icon }) => {
        const active =
          pathname === href ||
          pathname.startsWith(`${href}/`) ||
          (href === "/dashboard/directorio" &&
            (pathname.startsWith("/dashboard/clientes") ||
              pathname.startsWith("/dashboard/acreedores")));
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`text-stc-label focus-visible:border-stc-focus flex min-h-11 items-center gap-3 rounded-xl border border-transparent px-4 py-3 font-medium transition-colors focus-visible:outline-none ${active ? "bg-[#143d34] text-white" : "text-[#c1ccc8] hover:bg-[#172a25] hover:text-white"}`}
            >
              <Icon size={19} aria-hidden="true" />
              <span>{title}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function Profile() {
  return (
    <Show when="signed-in">
      <UserButton
        afterSwitchSessionUrl="/dashboard/resumen"
        fallback={<CircleUser aria-label="Perfil" />}
        userProfileMode="navigation"
        userProfileUrl="/dashboard/config"
        showName
      />
    </Show>
  );
}

export default function SidebarDashboard() {
  const pathname = usePathname() ?? "";
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-[#263c35] bg-[#0d1d19] lg:flex">
        <Link
          href="/dashboard/resumen"
          className="px-7 pt-8 pb-8 text-lg font-semibold tracking-tight text-white focus-visible:outline-1 focus-visible:outline-[#75d4b6]"
        >
          SigueTuCobro<span className="text-[#75d4b6]">.</span>
        </Link>
        <nav aria-label="Navegación principal" className="flex-1 px-3">
          <NavigationLinks pathname={pathname} />
        </nav>
        <div className="border-t border-[#263c35] px-5 py-5">
          <Profile />
        </div>
      </aside>

      <div className="stc-mobile-nav-space lg:hidden">
        <div className="stc-mobile-nav border-stc-border bg-stc-surface text-stc-text border">
          <div className="flex min-h-16 items-center gap-1 p-1">
            <nav aria-label="Accesos del panel" className="min-w-0 flex-1">
              <ul className="grid grid-cols-4 gap-1">
                {NAVIGATION.filter(
                  (item) => item.href !== "/dashboard/config",
                ).map(({ href, title, icon: Icon }) => {
                  const active =
                    pathname === href ||
                    pathname.startsWith(`${href}/`) ||
                    (href === "/dashboard/directorio" &&
                      (pathname.startsWith("/dashboard/clientes") ||
                        pathname.startsWith("/dashboard/acreedores")));
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        onClick={() => setOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={`focus-visible:border-stc-focus focus-visible:bg-stc-hover flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-xl border px-1 py-2 text-xs focus-visible:outline-none ${active ? "border-stc-accent bg-stc-hover font-semibold" : "border-transparent"}`}
                      >
                        <Icon size={18} aria-hidden="true" />
                        <span>
                          {href === "/dashboard/cuentas-cobro"
                            ? "Cuentas"
                            : title}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
            <button
              ref={menuButton}
              type="button"
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={open}
              aria-controls="mobile-dashboard-navigation"
              onClick={() => setOpen((value) => !value)}
              className="focus-visible:border-stc-focus inline-flex h-11 w-11 items-center justify-center rounded-lg border border-transparent text-white hover:bg-[#172a25] focus-visible:outline-none"
            >
              {open ? (
                <X size={22} aria-hidden="true" />
              ) : (
                <Menu size={22} aria-hidden="true" />
              )}
            </button>
          </div>
          {open && (
            <nav
              id="mobile-dashboard-navigation"
              aria-label="Navegación móvil"
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setOpen(false);
                  menuButton.current?.focus();
                }
              }}
              className="border-t border-[#263c35] px-3 pt-3 pb-5"
            >
              <NavigationLinks
                pathname={pathname}
                settingsOnly
                onNavigate={() => setOpen(false)}
              />
              <div className="px-4 pt-5">
                <Profile />
              </div>
            </nav>
          )}
        </div>
      </div>
    </>
  );
}
