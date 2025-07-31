import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '@/lib/data-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Beer, Calendar, Plus, Beaker, ArrowUpDown, Leaf } from 'lucide-react';
import { findBeerVarietyById, getProductionStatusName } from '@/lib/mock-data';
import { ProductionBatch, ProductionStatus } from '@/lib/types';

export default function ProductionPage() {
  const { beerVarieties, productionBatches, addProductionBatch, inventoryItems } = useData();
  const navigate = useNavigate();
  
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  
  const [newBatch, setNewBatch] = useState<Omit<ProductionBatch, 'id'>>({
    batchNumber: `B${String(productionBatches.length + 1).padStart(3, '0')}-2024`,
    beerVarietyId: '',
    volumeProduced: 0,
    brewDate: new Date(),
    status: 'Planning',
    notes: ''
  });
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setNewBatch({
      ...newBatch,
      [name]: name === 'volumeProduced' ? parseFloat(value) : value
    });
  };
  
  const handleSelectChange = (name: string, value: string) => {
    setNewBatch({
      ...newBatch,
      [name]: value
    });
  };
  
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Asumimos que addProductionBatch lanza un error si hay algún problema
      addProductionBatch(newBatch);
      
      setSuccessMessage("Batch creado exitosamente y se han descontado los insumos necesarios");
      setIsAddDialogOpen(false);
      setNewBatch({
        batchNumber: `B${String(productionBatches.length + 2).padStart(3, '0')}-2024`,
        beerVarietyId: '',
        volumeProduced: 0,
        brewDate: new Date(),
        status: 'Planning',
        notes: ''
      });
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccessMessage(null);
      }, 3000);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Error al crear el lote";
      setErrorMessage(errorMessage);
      
      // Clear error message after 3 seconds
      setTimeout(() => {
        setErrorMessage(null);
      }, 3000);
    }
  };
  
  // Filter batches based on active tab
  const filteredBatches = productionBatches.filter(batch => {
    if (activeTab === 'all') return true;
    if (activeTab === 'active') return batch.status !== 'Finished' && batch.status !== 'ReadyForSale';
    if (activeTab === 'planning') return batch.status === 'Planning';
    if (activeTab === 'brewing') return batch.status === 'Brewing' || batch.status === 'Fermenting';
    if (activeTab === 'conditioning') return batch.status === 'Conditioning';
    if (activeTab === 'packaging') return batch.status === 'Packaging';
    if (activeTab === 'finished') return batch.status === 'Finished' || batch.status === 'ReadyForSale';
    return true;
  });
  
  // Sort batches based on sort order
  const sortedBatches = [...filteredBatches].sort((a, b) => {
    if (sortOrder === 'newest') {
      return b.brewDate.getTime() - a.brewDate.getTime();
    } else {
      return a.brewDate.getTime() - b.brewDate.getTime();
    }
  });
  
  // Get status progress
  const getStatusProgress = (status: ProductionStatus): number => {
    const statusProgress: Record<ProductionStatus, number> = {
      'Planning': 10,
      'Brewing': 25,
      'Fermenting': 50,
      'Conditioning': 75,
      'Packaging': 90,
      'QualityControl': 95,
      'ReadyForSale': 98,
      'Finished': 100
    };
    
    return statusProgress[status] || 0;
  };
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Producción</h1>
          <p className="text-muted-foreground">
            Gestiona los lotes de producción de tu cervecería.
          </p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Batch
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Crear Nuevo Batch</DialogTitle>
              <DialogDescription>
                Registra un nuevo lote de producción. Podrás actualizar su estado y detalles más adelante.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="batchNumber">Número de Batch</Label>
                    <Input
                      id="batchNumber"
                      name="batchNumber"
                      value={newBatch.batchNumber}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="brewDate">Fecha de Cocción</Label>
                    <Input
                      id="brewDate"
                      name="brewDate"
                      type="date"
                      value={newBatch.brewDate instanceof Date ? newBatch.brewDate.toISOString().split('T')[0] : ''}
                      onChange={(e) => {
                        setNewBatch({
                          ...newBatch,
                          brewDate: new Date(e.target.value)
                        });
                      }}
                      required
                    />
                  </div>
                </div>
                
                <div className="grid gap-2">
                  <Label htmlFor="beerVarietyId">Variedad de Cerveza</Label>
                  <Select 
                    value={newBatch.beerVarietyId} 
                    onValueChange={(value) => handleSelectChange('beerVarietyId', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona una variedad" />
                    </SelectTrigger>
                    <SelectContent>
                      {beerVarieties.map(beer => (
                        <SelectItem key={beer.id} value={beer.id}>
                          {beer.name} ({beer.style})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="volumeProduced">Volumen (Litros)</Label>
                    <Input
                      id="volumeProduced"
                      name="volumeProduced"
                      type="number"
                      min="0"
                      step="5"
                      value={newBatch.volumeProduced}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="status">Estado Inicial</Label>
                    <Select 
                      value={newBatch.status} 
                      onValueChange={(value) => handleSelectChange('status', value as ProductionStatus)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona un estado" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Planning">Planificación</SelectItem>
                        <SelectItem value="Brewing">Cocción</SelectItem>
                        <SelectItem value="Fermenting">Fermentación</SelectItem>
                        <SelectItem value="Conditioning">Maduración</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="grid gap-2">
                  <Label htmlFor="notes">Notas</Label>
                  <Textarea
                    id="notes"
                    name="notes"
                    value={newBatch.notes}
                    onChange={handleInputChange}
                    placeholder="Detalles adicionales del lote..."
                    className="min-h-[100px]"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">Crear Batch</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      
      {/* Success or error messages */}
      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-800 rounded-md p-4 flex items-center">
          <svg className="w-5 h-5 mr-2 text-green-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          {successMessage}
        </div>
      )}
      
      {errorMessage && (
        <div className="bg-red-50 border border-red-200 text-red-800 rounded-md p-4 flex items-center">
          <svg className="w-5 h-5 mr-2 text-red-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {errorMessage}
        </div>
      )}
      
      {/* Tabs for filtering batches */}
      <div className="flex flex-col md:flex-row justify-between gap-4">
        <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab} className="w-full md:w-auto">
          <TabsList className="grid grid-cols-3 md:grid-cols-7 w-full md:w-auto">
            <TabsTrigger value="all">Todos</TabsTrigger>
            <TabsTrigger value="active">Activos</TabsTrigger>
            <TabsTrigger value="planning">Planificados</TabsTrigger>
            <TabsTrigger value="brewing">En Cocción</TabsTrigger>
            <TabsTrigger value="conditioning">Maduración</TabsTrigger>
            <TabsTrigger value="packaging">Envasado</TabsTrigger>
            <TabsTrigger value="finished">Finalizados</TabsTrigger>
          </TabsList>
        </Tabs>
        
        <Button
          variant="outline"
          size="sm"
          onClick={() => setSortOrder(sortOrder === 'newest' ? 'oldest' : 'newest')}
          className="w-full md:w-auto"
        >
          <ArrowUpDown className="mr-2 h-4 w-4" />
          {sortOrder === 'newest' ? 'Más recientes primero' : 'Más antiguos primero'}
        </Button>
      </div>
      
      {/* Production Batches List */}
      <div className="space-y-4">
        {sortedBatches.length > 0 ? (
          sortedBatches.map(batch => {
            const beerVariety = findBeerVarietyById(batch.beerVarietyId);
            const progress = getStatusProgress(batch.status);
            
            return (
              <Card 
                key={batch.id}
                className="hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => navigate(`/production/${batch.id}`)}
              >
                <CardContent className="p-4 md:p-6">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {/* Left: Batch info */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Beaker className="h-5 w-5 text-amber-500" />
                        <h3 className="font-semibold text-lg">{batch.batchNumber}</h3>
                      </div>
                      <p className="text-muted-foreground">
                        {beerVariety?.name || 'Cerveza sin especificar'}
                      </p>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-500" />
                        <span className="text-sm text-muted-foreground">
                          {batch.brewDate.toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    
                    {/* Middle: Status and progress */}
                    <div className="md:col-span-2 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Estado: {getProductionStatusName(batch.status)}</span>
                        <span>{batch.volumeProduced} litros</span>
                      </div>
                      <Progress value={progress} className="h-2" />
                      {batch.notes && (
                        <p className="text-sm text-muted-foreground line-clamp-1">
                          {batch.notes}
                        </p>
                      )}
                    </div>
                    
                    {/* Right: Packaging status */}
                    <div className="flex flex-col md:items-end justify-center">
                      {batch.packagingDetails && batch.packagingDetails.length > 0 ? (
                        <div className="flex flex-col md:items-end">
                          <span className="text-sm font-medium">Envasado</span>
                          <span className="text-sm text-green-600">
                            {batch.packagingDetails.reduce((sum, detail) => sum + detail.quantity, 0)} unidades
                          </span>
                        </div>
                      ) : (
                        <div className="flex flex-col md:items-end">
                          <span className="text-sm text-muted-foreground">
                            {batch.status === 'Finished' || batch.status === 'ReadyForSale' 
                              ? 'No envasado aún'
                              : 'Pendiente de envasar'}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="text-center">No hay lotes que coincidan con el filtro</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <Beer className="mx-auto h-12 w-12 text-yellow-500 mb-4" />
              <p className="text-muted-foreground mb-4">
                No se encontraron lotes de producción con los filtros actuales.
              </p>
              <Button onClick={() => setIsAddDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Crear Nuevo Batch
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}