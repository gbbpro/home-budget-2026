"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Overview" },
  { href: "/income", label: "Income" },
  { href: "/bills", label: "Bills" },
  { href: "/fund", label: "Fund" },
  { href: "/savings", label: "Savings" },
  { href: "/investments", label: "Investments" },
  { href: "/projects", label: "Projects" },
];

/** A row of links on wide screens; a menu on a phone, where seven links don't fit. */
export default function Nav({ signOut }: { signOut: React.ReactNode }) {
  const path = usePathname();
  const links = (
    <nav className="nav" aria-label="Main">
      {LINKS.map((l) => {
        const active = l.href === "/" ? path === "/" : path.startsWith(l.href);
        return (
          <Link key={l.href} href={l.href} aria-current={active ? "page" : undefined}>
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
  return (
    <>
      <details
        key={path} // closes after moving to another page
        className="sm:hidden"
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          e.currentTarget.open = false;
          e.currentTarget.querySelector("summary")?.focus();
        }}
      >
        <summary className="rounded-card"><span className="btn btn-quiet">Menu</span></summary>
        <div className="menu">
          {links}
          <div className="mt-2 border-t border-rule pt-2">{signOut}</div>
        </div>
      </details>
      <div className="-ml-3 hidden w-full min-w-0 sm:block xl:ml-0 xl:w-auto xl:flex-1">{links}</div>
    </>
  );
}
