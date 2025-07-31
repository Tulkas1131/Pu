import { useState, useEffect } from "react";
import { useLocation, Link, Outlet } from "react-router-dom";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import { cn } from "@/lib/utils";



export default function MainLayout() {
  const [isMobile, setIsMobile] = useState(false);
  const location = useLocation();

  // Check if current screen is mobile
  useEffect(() => {
    const checkIfMobile = () => setIsMobile(window.innerWidth < 768);
    checkIfMobile();
    window.addEventListener("resize", checkIfMobile);
    return () => window.removeEventListener("resize", checkIfMobile);
  }, []);

  const navigationItems = [
    { name: "Panel de Control", path: "/" },
    { name: "Cervezas", path: "/beers" },
    { name: "Producción", path: "/production" },
    { name: "Envasado", path: "/packaging" },
    { name: "Inventario", path: "/inventory" },
    { name: "Clientes", path: "/clientes" },
    { name: "Ventas", path: "/ventas" },
  ];

  const NavLinks = () => (
    <nav className="flex flex-col md:flex-row gap-1 md:gap-2">
      {navigationItems.map((item) => (
        <Link key={item.path} to={item.path}>
          <Button
            variant={location.pathname === item.path ? "default" : "ghost"}
            className={cn(
              "justify-start w-full md:w-auto",
              location.pathname === item.path && "bg-yellow-500 hover:bg-yellow-600 text-black"
            )}
          >
            {item.name}
          </Button>
        </Link>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-black text-white shadow-md">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <img 
              src="/logo-placeholder.svg" 
              alt="Pukalan Logo" 
              className="h-10 w-10"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }} 
            />
            <h1 className="text-xl md:text-2xl font-bold text-yellow-500">Pukalan-1.0</h1>
          </div>

          {/* Mobile menu */}
          {isMobile ? (
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-6 w-6 text-yellow-500" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="bg-black text-white">
                <div className="py-6">
                  <h2 className="text-lg font-semibold text-yellow-500 mb-4">Menú</h2>
                  <NavLinks />
                </div>
              </SheetContent>
            </Sheet>
          ) : (
            <NavLinks />
          )}
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 container mx-auto px-4 py-6">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-black text-white py-4">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-gray-400">
            Pukalan-1.0 © {new Date().getFullYear()} - Sistema de Gestión para Microcervecerías
          </p>
        </div>
      </footer>
    </div>
  );
}