import { Navbar } from "@/components/layout/Navbar";

/** Layout for inner pages: fixed navbar + black canvas. */
export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar visible />
      <main className="min-h-screen bg-black px-4 pt-32 pb-24 md:px-12">{children}</main>
    </>
  );
}
