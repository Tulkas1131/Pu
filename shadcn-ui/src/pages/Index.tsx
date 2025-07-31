import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { useData } from '@/lib/data-context';
import { 
  BarChart, 
  Calendar, 
  Beer, 
  Package, 
  ShoppingCart, 
  AlertCircle, 
  TrendingUp, 
  Check
} from "lucide-react";
import { findBeerVarietyById, getProductionStatusName } from '@/lib/mock-data';

export default function Dashboard() {
  const { productionBatches, beerVarieties, inventoryItems, packagingFormats } = useData();
  const navigate = useNavigate();
  
  // Calculate statistics
  const activeBatches = productionBatches.filter(batch => 
    batch.status !== 'Finished' && batch.status !== 'ReadyForSale'
  );
  
  const lowStockItems = inventoryItems.filter(item => 
    item.minimumStockLevel && item.inStockQuantity <= item.minimumStockLevel
  );
  
  const totalProduction = productionBatches.reduce(
    (total, batch) => total + batch.volumeProduced, 
    0
  );
  
  const recentBatches = [...productionBatches]
    .sort((a, b) => b.brewDate.getTime() - a.brewDate.getTime())
    .slice(0, 4);
  
  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Panel de Control</h1>
        <p className="text-muted-foreground">
          Vista general de la producción y gestión de la microcervecería.
        </p>
      </div>
      
      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Litros Producidos</CardTitle>
            <BarChart className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProduction} L</div>
            <p className="text-xs text-muted-foreground">
              Total histórico
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Batches Activos</CardTitle>
            <Beer className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeBatches.length}</div>
            <p className="text-xs text-muted-foreground">
              En diferentes etapas
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Variedades</CardTitle>
            <Package className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{beerVarieties.length}</div>
            <p className="text-xs text-muted-foreground">
              Recetas disponibles
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alertas Inventario</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{lowStockItems.length}</div>
            <p className="text-xs text-muted-foreground">
              Ítems bajo nivel mínimo
            </p>
          </CardContent>
        </Card>
      </div>
      
      {/* Active Batches Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Batches Activos</h2>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => navigate('/production')}
          >
            Ver todos
          </Button>
        </div>
        
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {activeBatches.length > 0 ? (
            activeBatches.slice(0, 3).map(batch => {
              const beerVariety = findBeerVarietyById(batch.beerVarietyId);
              
              // Calculate progress based on status
              const statusProgress = {
                'Planning': 10,
                'Brewing': 25,
                'Fermenting': 50,
                'Conditioning': 75,
                'Packaging': 90,
                'QualityControl': 95,
                'ReadyForSale': 100,
                'Finished': 100
              };
              
              const progress = statusProgress[batch.status] || 0;
              
              return (
                <Card key={batch.id} className="overflow-hidden">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-center">
                      <CardTitle>{beerVariety?.name || 'Cerveza'}</CardTitle>
                      <div className="px-2 py-1 rounded-full text-xs bg-yellow-100 text-yellow-800">
                        {batch.batchNumber}
                      </div>
                    </div>
                    <CardDescription>
                      {batch.volumeProduced} litros • {new Date(batch.brewDate).toLocaleDateString()}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pb-2">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Estado: {getProductionStatusName(batch.status)}</span>
                        <span>{progress}%</span>
                      </div>
                      <Progress value={progress} className="h-2" />
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="w-full"
                      onClick={() => navigate(`/production/${batch.id}`)}
                    >
                      Ver detalles
                    </Button>
                  </CardFooter>
                </Card>
              );
            })
          ) : (
            <Card className="col-span-full">
              <CardContent className="pt-6 text-center">
                <p className="text-muted-foreground">No hay lotes activos actualmente.</p>
                <Button className="mt-4" onClick={() => navigate('/production')}>
                  Crear nuevo lote
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
      
      {/* Inventory Alerts and Recent Batches */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Inventory Alerts */}
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>Alertas de Inventario</CardTitle>
            <CardDescription>Insumos bajo el nivel mínimo</CardDescription>
          </CardHeader>
          <CardContent className="max-h-[300px] overflow-auto">
            {lowStockItems.length > 0 ? (
              <div className="space-y-4">
                {lowStockItems.map(item => (
                  <div key={item.id} className="flex justify-between items-center">
                    <div className="space-y-1">
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-muted-foreground">{item.category}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-center">
                        <p className="text-sm font-medium">{item.inStockQuantity}</p>
                        <p className="text-xs text-muted-foreground">{item.unit}</p>
                      </div>
                      <div className="w-2 h-2 rounded-full bg-red-500"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center">
                <Check className="mx-auto h-10 w-10 text-green-500 mb-2" />
                <p>Todos los insumos tienen stock suficiente</p>
              </div>
            )}
          </CardContent>
          <CardFooter>
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => navigate('/inventory')}
            >
              Gestionar inventario
            </Button>
          </CardFooter>
        </Card>
        
        {/* Recent Batches */}
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>Batches Recientes</CardTitle>
            <CardDescription>Últimos lotes producidos</CardDescription>
          </CardHeader>
          <CardContent className="max-h-[300px] overflow-auto">
            <div className="space-y-4">
              {recentBatches.map(batch => {
                const beerVariety = findBeerVarietyById(batch.beerVarietyId);
                return (
                  <div 
                    key={batch.id} 
                    className="flex justify-between items-center pb-2 border-b last:border-0"
                    onClick={() => navigate(`/production/${batch.id}`)}
                    role="button"
                  >
                    <div className="space-y-1">
                      <p className="font-medium">{batch.batchNumber}</p>
                      <p className="text-sm text-muted-foreground">{beerVariety?.name}</p>
                    </div>
                    <div>
                      <div className="px-2 py-1 rounded-full text-xs bg-gray-100">
                        {getProductionStatusName(batch.status)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
          <CardFooter>
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => navigate('/production')}
            >
              Ver todos los lotes
            </Button>
          </CardFooter>
        </Card>
      </div>
      
      {/* Quick Actions Section */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold">Acciones rápidas</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Button 
            variant="outline" 
            size="lg" 
            className="h-24 flex flex-col gap-2"
            onClick={() => navigate('/beers')}
          >
            <Beer className="h-5 w-5" />
            <span>Administrar Cervezas</span>
          </Button>
          
          <Button 
            variant="outline" 
            size="lg" 
            className="h-24 flex flex-col gap-2"
            onClick={() => navigate('/production')}
          >
            <Calendar className="h-5 w-5" />
            <span>Gestionar Producción</span>
          </Button>
          
          <Button 
            variant="outline" 
            size="lg" 
            className="h-24 flex flex-col gap-2"
            onClick={() => navigate('/packaging')}
          >
            <Package className="h-5 w-5" />
            <span>Envasado</span>
          </Button>
          
          <Button 
            variant="outline" 
            size="lg" 
            className="h-24 flex flex-col gap-2"
            onClick={() => navigate('/inventory')}
          >
            <ShoppingCart className="h-5 w-5" />
            <span>Inventario</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
