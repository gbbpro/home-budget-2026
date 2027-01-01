import Link from "next/link";
import Nav from "@/components/Nav";
import ThemeToggle from "@/components/ThemeToggle";
import PrivacyToggle from "@/components/PrivacyToggle";
import { Mark } from "@/components/ui";
import { logout } from "../actions";
import { requireSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSession();
  const signOut = <form action={logout}><button type="submit" className="btn-text">Sign out</button></form>;
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <header className="sticky top-0 z-10 border-b border-rule bg-paper">
        <div className="shell flex flex-wrap items-center gap-x-4 gap-y-1 py-2 xl:flex-nowrap">
          <Link href="/" className="mr-auto inline-flex min-h-10 items-center gap-2 whitespace-nowrap font-semibold no-underline xl:mr-0"><Mark /> Home Budget</Link>
          <div className="flex items-center xl:order-last">
            <span className="small mr-2 hidden whitespace-nowrap text-muted sm:inline">Hi, {session.name}</span>
            <PrivacyToggle />
            <ThemeToggle />
            <div className="hidden sm:block">{signOut}</div>
          </div>
          <Nav signOut={signOut} />
        </div>
      </header>
      <main id="main" className="shell pb-16 pt-8 md:pt-10">{children}</main>
    </>
  );
}
