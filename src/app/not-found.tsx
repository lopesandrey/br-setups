import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FileQuestion, Home, Search } from "lucide-react";

/**
 * 404 Not Found page
 * Displayed when a page doesn't exist
 */
export default function NotFound() {
  return (
    <main
      className="min-h-[80vh] flex flex-col items-center justify-center p-8 text-center"
      role="main"
      aria-labelledby="not-found-title"
    >
      <div className="bg-muted/50 p-4 rounded-full mb-6">
        <FileQuestion
          className="h-12 w-12 text-muted-foreground"
          aria-hidden="true"
        />
      </div>

      <h1 id="not-found-title" className="text-2xl font-bold mb-2">
        Página não encontrada
      </h1>

      <p className="text-muted-foreground mb-6 max-w-md">
        A página que você está procurando não existe ou foi removida.
      </p>

      <div className="flex gap-4">
        <Button asChild>
          <Link href="/" aria-label="Voltar para a página inicial">
            <Home className="h-4 w-4 mr-2" aria-hidden="true" />
            Página inicial
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/setups" aria-label="Buscar setups">
            <Search className="h-4 w-4 mr-2" aria-hidden="true" />
            Buscar setups
          </Link>
        </Button>
      </div>
    </main>
  );
}
