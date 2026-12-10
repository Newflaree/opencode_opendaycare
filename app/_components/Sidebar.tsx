"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ComponentType } from "react";
import Icon, { type IconProps } from "./Icon";
import { usePostComposer } from "./PostComposerProvider";

function FeedIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
    </Icon>
  );
}

function KidsIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="9" cy="7" r="3" />
      <circle cx="17" cy="9" r="2.4" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 20a5 5 0 0 1 5.5-4.9" />
    </Icon>
  );
}

function NoticesIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0" />
    </Icon>
  );
}

function AccountIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </Icon>
  );
}

type NavItem = {
  href: string;
  label: string;
  icon: ComponentType<IconProps>;
  /** "/" must match exactly; other items match nested paths too. */
  exact?: boolean;
};

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Feed", icon: FeedIcon, exact: true },
  { href: "/kids", label: "Niños", icon: KidsIcon },
  { href: "/notices", label: "Avisos", icon: NoticesIcon },
  { href: "/account", label: "Mi cuenta", icon: AccountIcon },
];

export default function Sidebar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const { openComposer } = usePostComposer();

  const closeMenu = () => setMenuOpen(false);

  function handleNewPostClick() {
    closeMenu();
    openComposer();
  }

  return (
    <>
      {/* Mobile: hamburger opens the sidebar as a drawer */}
      {!menuOpen && (
        <button
          type="button"
          aria-label="Abrir menú"
          onClick={() => setMenuOpen(true)}
          className="fixed top-4 left-4 z-[60] flex size-10 items-center justify-center rounded-xl border border-card-border bg-card text-ink md:hidden"
        >
          <Icon className="size-5">
            <path d="M4 6h16M4 12h16M4 18h16" />
          </Icon>
        </button>
      )}

      {/* Mobile: click on the overlay closes the drawer */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 bg-ink/40 md:hidden"
          onClick={closeMenu}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-62 shrink-0 flex-col border-r border-card-border bg-card px-4 py-6 transition-transform duration-200 md:sticky md:bottom-auto md:h-screen md:translate-x-0 ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Link
          href="/"
          onClick={closeMenu}
          className="flex items-center gap-[11px] px-2 pt-1 pb-[22px]"
        >
          <span className="flex size-[38px] shrink-0 items-center justify-center rounded-xl bg-linear-[155deg] from-logo-from to-accent">
            <Icon className="size-[21px]" stroke="#fff" strokeWidth={2.2}>
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </Icon>
          </span>
          <span>
            <span className="block font-display text-[17px] leading-none font-semibold text-ink">
              OpenDayCare
            </span>
            <span className="mt-0.5 block text-[11.5px] text-muted">Sala Soles</span>
          </span>
        </Link>

        <button
          type="button"
          onClick={handleNewPostClick}
          className="mb-[18px] flex w-full items-center justify-center gap-2 rounded-[14px] bg-linear-to-b from-cta-from to-cta-to px-3 py-3 text-[14.5px] font-extrabold text-white shadow-cta"
        >
          <Icon className="size-[17px]" stroke="#fff" strokeWidth={2.4}>
            <path d="M12 5v14M5 12h14" />
          </Icon>
          Nueva publicación
        </button>

        <nav className="flex flex-1 flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenu}
                className={`flex items-center gap-3 rounded-xl px-3 py-[11px] text-[14.5px] ${
                  active
                    ? "bg-coral-tint font-extrabold text-coral"
                    : "font-semibold text-nav-inactive"
                }`}
              >
                <item.icon className="size-[19px]" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-2.5 border-t border-card-border pt-3.5">
          <div className="flex items-center gap-[11px] px-2 py-1.5">
            <span className="flex size-[38px] shrink-0 items-center justify-center rounded-full bg-accent font-display text-[16px] font-semibold text-white">
              C
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[14px] font-extrabold text-ink">
                Caro Giménez
              </span>
              <span className="block text-xs text-muted">Maestra · Soles</span>
            </span>
            <Link
              href="/auth/login"
              onClick={closeMenu}
              title="Cerrar sesión"
              className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-cream text-muted-dark"
            >
              <Icon className="size-4">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
              </Icon>
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}
