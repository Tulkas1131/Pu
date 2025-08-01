import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainLayout from './components/layout/main-layout';
import { DataProvider } from './lib/data-context';
import { DbProvider } from './lib/db-context';

// Pages
import Index from './pages/Index';
import NotFound from './pages/NotFound';
import BeersPage from './pages/BeersPage';
import ProductionPage from './pages/ProductionPage';
import PackagingPage from './pages/PackagingPage';
import InventoryPage from './pages/InventoryPage';
import BatchDetailsPage from './pages/BatchDetailsPage';
import BeerDetailsPage from './pages/BeerDetailsPage';
import ClientesPage from './pages/ClientesPage';
import ClienteDetailsPage from './pages/ClienteDetailsPage';
import VentasPage from './pages/VentasPage';

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <DataProvider>
      <DbProvider>
        <TooltipProvider>
        <Toaster />
        <BrowserRouter>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/" element={<Index />} />
              <Route path="/beers" element={<BeersPage />} />
              <Route path="/beers/:id" element={<BeerDetailsPage />} />
              <Route path="/production" element={<ProductionPage />} />
              <Route path="/production/:id" element={<BatchDetailsPage />} />
              <Route path="/packaging" element={<PackagingPage />} />
              <Route path="/inventory" element={<InventoryPage />} />
              <Route path="/clientes" element={<ClientesPage />} />
              <Route path="/clientes/:id" element={<ClienteDetailsPage />} />
              <Route path="/ventas" element={<VentasPage />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
      </DbProvider>
    </DataProvider>
  </QueryClientProvider>
);

export default App;
