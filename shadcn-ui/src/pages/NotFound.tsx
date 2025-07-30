import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center">
      <div className="space-y-6 text-center">
        <h1 className="text-6xl font-bold text-amber-500">404</h1>
        <h2 className="text-2xl font-semibold">Página No Encontrada</h2>
        <p className="text-muted-foreground max-w-md mx-auto">
          Lo sentimos, la página que estás buscando no existe o ha sido movida.
        </p>
        <Button asChild className="mt-4">
          <Link to="/">
            Volver al inicio
          </Link>
        </Button>
      </div>
    </div>
  );
}