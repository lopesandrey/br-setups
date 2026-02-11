import { Navbar } from "@/components/layout/Navbar";

/**
 * App layout with navigation
 * Wraps all authenticated/app pages
 */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <footer className="border-t py-6 bg-card">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>
            © {new Date().getFullYear()} Racing Setups. Feito para a comunidade
            de sim racing.
          </p>
        </div>
      </footer>
    </div>
  );
}
