import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useData } from '@/lib/data-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, Save, Beer, Calendar } from 'lucide-react';
import { BeerVariety } from '@/lib/types';
import { productionBatchesMock } from '@/lib/mock-data';

export default function BeerDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { beerVarieties, updateBeerVariety } = useData();
  const navigate = useNavigate();
  
  const [beer, setBeer] = useState<BeerVariety | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedBeer, setEditedBeer] = useState<BeerVariety | null>(null);
  
  // Find the beer variety and related batches
  useEffect(() => {
    const foundBeer = beerVarieties.find(b => b.id === id);
    if (foundBeer) {
      setBeer(foundBeer);
      setEditedBeer(foundBeer);
    } else {
      navigate('/beers');
    }
  }, [id, beerVarieties, navigate]);
  
  // Find related batches for this beer
  const relatedBatches = productionBatchesMock.filter(batch => batch.beerVarietyId === id);
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (!editedBeer) return;
    
    const { name, value } = e.target;
    setEditedBeer({
      ...editedBeer,
      [name]: name === 'abv' || name === 'ibu' ? parseFloat(value) : value
    });
  };
  
  const handleSave = () => {
    if (!editedBeer || !id) return;
    
    updateBeerVariety(id, editedBeer);
    setBeer(editedBeer);
    setIsEditing(false);
  };
  
  if (!beer) {
    return <div>Cargando...</div>;
  }
  
  return (
    <div className="space-y-6">
      {/* Header with back button */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => navigate('/beers')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{beer.name}</h1>
            <p className="text-muted-foreground">{beer.style}</p>
          </div>
        </div>
        {!isEditing ? (
          <Button onClick={() => setIsEditing(true)}>Editar</Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => {
              setIsEditing(false);
              setEditedBeer(beer);
            }}>
              Cancelar
            </Button>
            <Button onClick={handleSave}>
              <Save className="mr-2 h-4 w-4" />
              Guardar Cambios
            </Button>
          </div>
        )}
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Beer Information */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Información de la Cerveza</CardTitle>
              <CardDescription>Detalles y características de la variedad</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {isEditing ? (
                // Edit Mode
                <div className="space-y-4">
                  <div className="grid gap-2">
                    <Label htmlFor="name">Nombre</Label>
                    <Input
                      id="name"
                      name="name"
                      value={editedBeer?.name || ''}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="style">Estilo</Label>
                    <Input
                      id="style"
                      name="style"
                      value={editedBeer?.style || ''}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="abv">ABV %</Label>
                      <Input
                        id="abv"
                        name="abv"
                        type="number"
                        step="0.1"
                        min="0"
                        value={editedBeer?.abv || 0}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="ibu">IBU</Label>
                      <Input
                        id="ibu"
                        name="ibu"
                        type="number"
                        step="1"
                        min="0"
                        value={editedBeer?.ibu || 0}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="color">Color</Label>
                      <Input
                        id="color"
                        name="color"
                        value={editedBeer?.color || ''}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="description">Descripción</Label>
                    <Textarea
                      id="description"
                      name="description"
                      value={editedBeer?.description || ''}
                      onChange={handleInputChange}
                      className="min-h-[150px]"
                      required
                    />
                  </div>
                </div>
              ) : (
                // View Mode
                <div className="space-y-6">
                  <div className="flex justify-between">
                    <div className="flex items-center gap-4 bg-yellow-50 rounded-lg p-3">
                      <div className="p-2 bg-yellow-100 rounded-full">
                        <Beer className="h-6 w-6 text-yellow-600" />
                      </div>
                      <div>
                        <h4 className="font-medium">Creada</h4>
                        <p className="text-sm text-muted-foreground">
                          {beer.createdAt.toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4 bg-green-50 rounded-lg p-3">
                      <div className="p-2 bg-green-100 rounded-full">
                        <Calendar className="h-6 w-6 text-green-600" />
                      </div>
                      <div>
                        <h4 className="font-medium">Batches Producidos</h4>
                        <p className="text-sm text-muted-foreground">
                          {relatedBatches.length} lotes
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4 py-2">
                    <div className="p-4 border rounded-lg text-center">
                      <h4 className="text-sm text-muted-foreground mb-1">ABV</h4>
                      <p className="text-2xl font-bold">{beer.abv}%</p>
                    </div>
                    <div className="p-4 border rounded-lg text-center">
                      <h4 className="text-sm text-muted-foreground mb-1">IBU</h4>
                      <p className="text-2xl font-bold">{beer.ibu}</p>
                    </div>
                    <div className="p-4 border rounded-lg text-center">
                      <h4 className="text-sm text-muted-foreground mb-1">Color</h4>
                      <p className="text-2xl font-bold">{beer.color}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="font-medium">Estilo</h3>
                    <p>{beer.style}</p>
                  </div>
                  
                  <Separator />
                  
                  <div className="space-y-2">
                    <h3 className="font-medium">Descripción</h3>
                    <p className="whitespace-pre-line">{beer.description}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        
        {/* Sidebar with Batch History */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Historial de Batches</CardTitle>
              <CardDescription>Batches producidos con esta cerveza</CardDescription>
            </CardHeader>
            <CardContent>
              {relatedBatches.length > 0 ? (
                <div className="space-y-3 max-h-[400px] overflow-y-auto">
                  {relatedBatches.map(batch => (
                    <div 
                      key={batch.id}
                      className="flex justify-between items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50"
                      onClick={() => navigate(`/production/${batch.id}`)}
                    >
                      <div>
                        <p className="font-medium">{batch.batchNumber}</p>
                        <p className="text-sm text-muted-foreground">
                          {batch.volumeProduced} litros • {batch.brewDate.toLocaleDateString()}
                        </p>
                      </div>
                      <div className="px-2 py-1 rounded-full text-xs bg-gray-100">
                        {batch.status}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <p className="text-muted-foreground">
                    No hay lotes registrados para esta cerveza.
                  </p>
                  <Button 
                    variant="link" 
                    className="mt-2"
                    onClick={() => navigate('/production')}
                  >
                    Crear un lote
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Acciones</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Button 
                  className="w-full" 
                  onClick={() => navigate('/production')}
                >
                  Crear Nuevo Batch
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => navigate('/beers')}
                >
                  Volver a Cervezas
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}