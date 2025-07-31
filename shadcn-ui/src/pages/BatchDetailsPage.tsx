import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useData } from '@/lib/data-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertCircle, ArrowLeft, Save, Beer, Calendar, Beaker, PlusCircle, Clock } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ProductionStatus, ProductionBatch, PackagingDetail } from '@/lib/types';
import { findBeerVarietyById, findPackagingFormatById, getProductionStatusName } from '@/lib/mock-data';

export default function BatchDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { 
    beerVarieties, 
    productionBatches, 
    updateProductionBatch, 
    packagingFormats,
    addPackagingDetail
  } = useData();
  const navigate = useNavigate();
  
  const [batch, setBatch] = useState<ProductionBatch | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedBatch, setEditedBatch] = useState<ProductionBatch | null>(null);
  const [isPackagingDialogOpen, setIsPackagingDialogOpen] = useState(false);
  
  const [newPackaging, setNewPackaging] = useState<Omit<PackagingDetail, 'id'>>({
    batchId: id || '',
    formatId: '',
    quantity: 0,
    packagingDate: new Date()
  });
  
  // Find the production batch
  useEffect(() => {
    const foundBatch = productionBatches.find(b => b.id === id);
    if (foundBatch) {
      setBatch(foundBatch);
      setEditedBatch(foundBatch);
    } else {
      navigate('/production');
    }
  }, [id, productionBatches, navigate]);
  
  const beerVariety = batch ? findBeerVarietyById(batch.beerVarietyId) : null;
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (!editedBatch) return;
    
    const { name, value } = e.target;
    setEditedBatch({
      ...editedBatch,
      [name]: name === 'volumeProduced' ? parseFloat(value) : value
    });
  };
  
  const handleSelectChange = (name: string, value: string) => {
    if (!editedBatch) return;
    
    setEditedBatch({
      ...editedBatch,
      [name]: value
    });
  };
  
  const handlePackagingInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewPackaging({
      ...newPackaging,
      [name]: name === 'quantity' ? parseInt(value) : value
    });
  };
  
  const handleSave = () => {
    if (!editedBatch || !id) return;
    
    updateProductionBatch(id, editedBatch);
    setBatch(editedBatch);
    setIsEditing(false);
  };
  
  const [packagingError, setPackagingError] = useState<string | null>(null);
  
  const handleAddPackaging = (e: React.FormEvent) => {
    e.preventDefault();
    setPackagingError(null);
    
    if (!id || !batch) return;
    
    // Obtener el formato de envasado seleccionado
    const selectedFormat = packagingFormats.find(f => f.id === newPackaging.formatId);
    if (!selectedFormat) {
      setPackagingError('Debe seleccionar un formato de envasado válido');
      return;
    }
    
    // Calcular el volumen total del nuevo envasado
    const newPackagingVolume = selectedFormat.volume * newPackaging.quantity;
    
    // Calcular el volumen ya envasado
    const existingPackagingVolume = (batch.packagingDetails || []).reduce((total, detail) => {
      const format = packagingFormats.find(f => f.id === detail.formatId);
      return total + (format ? format.volume * detail.quantity : 0);
    }, 0);
    
    // Calcular volumen total después de agregar el nuevo envasado
    const totalPackagedVolume = existingPackagingVolume + newPackagingVolume;
    
    // Verificar si se excede el volumen del lote
    if (totalPackagedVolume > batch.volumeProduced) {
      const remainingVolume = batch.volumeProduced - existingPackagingVolume;
      const maxQuantity = Math.floor(remainingVolume / selectedFormat.volume);
      
      setPackagingError(
        `No hay suficiente volumen disponible. ` +
        `Volumen restante: ${remainingVolume.toFixed(2)}L. ` +
        `Máximo posible para este formato: ${maxQuantity} unidades.`
      );
      return;
    }
    
    // Si todo está bien, proceder con el registro
    addPackagingDetail(id, {
      ...newPackaging,
      packagingDate: new Date(newPackaging.packagingDate),
      expiryDate: newPackaging.expiryDate ? new Date(newPackaging.expiryDate) : undefined
    });
    
    setIsPackagingDialogOpen(false);
    setNewPackaging({
      batchId: id,
      formatId: '',
      quantity: 0,
      packagingDate: new Date()
    });
  };
  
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
  
  if (!batch) {
    return <div>Cargando...</div>;
  }
  
  return (
    <div className="space-y-6">
      {/* Header with back button */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Detalles del Batch</h2>
        <div className="flex items-center space-x-4">
          {!isEditing && (
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium">Estado:</span>
              <Select 
                value={batch?.status || ''} 
                onValueChange={(value) => {
                  if (batch) {
                    handleSelectChange('status', value);
                    // Save the status change immediately
                    updateProductionBatch(batch.id, { ...batch, status: value as ProductionStatus });
                  }
                }}
              >
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Seleccionar estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Planning">Planificación</SelectItem>
                  <SelectItem value="Brewing">Cocción</SelectItem>
                  <SelectItem value="Fermenting">Fermentación</SelectItem>
                  <SelectItem value="Conditioning">Acondicionamiento</SelectItem>
                  <SelectItem value="Packaging">Envasado</SelectItem>
                  <SelectItem value="QualityControl">Control de Calidad</SelectItem>
                  <SelectItem value="ReadyForSale">Listo para Venta</SelectItem>
                  <SelectItem value="Finished">Finalizado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
          <Button variant="outline" onClick={() => navigate('/production')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver a Producción
          </Button>
        </div>
      </div>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => navigate('/production')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{batch.batchNumber}</h1>
            <p className="text-muted-foreground">
              {beerVariety?.name || 'Cerveza sin especificar'} • {batch.volumeProduced} litros
            </p>
          </div>
        </div>
        {!isEditing ? (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsPackagingDialogOpen(true)}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Registrar Envasado
            </Button>
            <Button onClick={() => setIsEditing(true)}>Editar</Button>
          </div>
        ) : (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => {
              setIsEditing(false);
              setEditedBatch(batch);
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
        {/* Main Batch Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Status Card */}
          <Card className="overflow-hidden">
            <div className="bg-amber-50 p-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-amber-100 rounded-full">
                    <Beaker className="h-5 w-5 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-sm text-amber-800">Estado actual</p>
                    <h3 className="font-medium text-amber-900">{getProductionStatusName(batch.status)}</h3>
                  </div>
                </div>
                {!isEditing ? (
                  <div className="text-sm text-amber-800">
                    {getStatusProgress(batch.status)}% completado
                  </div>
                ) : (
                  <Select
                    value={editedBatch?.status}
                    onValueChange={(value) => handleSelectChange('status', value as ProductionStatus)}
                  >
                    <SelectTrigger className="w-[180px] bg-white">
                      <SelectValue placeholder="Cambiar estado" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Planning">Planificación</SelectItem>
                      <SelectItem value="Brewing">Cocción</SelectItem>
                      <SelectItem value="Fermenting">Fermentación</SelectItem>
                      <SelectItem value="Conditioning">Maduración</SelectItem>
                      <SelectItem value="Packaging">Envasado</SelectItem>
                      <SelectItem value="QualityControl">Control de Calidad</SelectItem>
                      <SelectItem value="ReadyForSale">Listo para Venta</SelectItem>
                      <SelectItem value="Finished">Finalizado</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </div>
              <Progress 
                value={getStatusProgress(batch.status)} 
                className="h-2 mt-4" 
              />
            </div>
          </Card>
          
          {/* Batch Details Card */}
          <Card>
            <CardHeader>
              <CardTitle>Detalles del Batch</CardTitle>
              <CardDescription>Información general y configuración</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {isEditing ? (
                // Edit Mode
                <div className="space-y-6">
                  {/* Mostrar advertencia si el batch está en estado de envasado o posterior pero no tiene detalles de envasado */}
                  {batch?.status && ['Packaging', 'QualityControl', 'ReadyForSale', 'Finished'].includes(batch.status) && 
                   (!batch.packagingDetails || batch.packagingDetails.length === 0) && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>Atención</AlertTitle>
                      <AlertDescription>
                        Este batch está en estado "{getProductionStatusName(batch.status as any)}" pero no se han registrado detalles de envasado. 
                        Por favor, asegúrate de registrar el envasado en la pestaña correspondiente.
                      </AlertDescription>
                    </Alert>
                  )}
                  
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <div className="grid gap-2">
                      <Label htmlFor="batchNumber">Número de Batch</Label>
                      <Input
                        id="batchNumber"
                        name="batchNumber"
                        value={editedBatch?.batchNumber || ''}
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
                        value={editedBatch?.brewDate instanceof Date 
                          ? editedBatch.brewDate.toISOString().split('T')[0] 
                          : ''}
                        onChange={(e) => {
                          setEditedBatch(editedBatch ? {
                            ...editedBatch,
                            brewDate: new Date(e.target.value)
                          } : null);
                        }}
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="beerVarietyId">Variedad de Cerveza</Label>
                      <Select 
                        value={editedBatch?.beerVarietyId} 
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
                    <div className="grid gap-2">
                      <Label htmlFor="volumeProduced">Volumen (Litros)</Label>
                      <Input
                        id="volumeProduced"
                        name="volumeProduced"
                        type="number"
                        min="0"
                        step="5"
                        value={editedBatch?.volumeProduced || 0}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="grid gap-2">
                    <Label htmlFor="notes">Notas</Label>
                    <Textarea
                      id="notes"
                      name="notes"
                      value={editedBatch?.notes || ''}
                      onChange={handleInputChange}
                      className="min-h-[120px]"
                    />
                  </div>
                </div>
              ) : (
                // View Mode
                <div className="space-y-6">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-4 bg-gray-50 rounded-lg p-3">
                      <div className="p-2 bg-gray-100 rounded-full">
                        <Beer className="h-6 w-6 text-amber-600" />
                      </div>
                      <div>
                        <h4 className="font-medium">Cerveza</h4>
                        <p className="text-sm text-muted-foreground">
                          {beerVariety?.name || 'No especificada'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {beerVariety?.style || ''}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4 bg-gray-50 rounded-lg p-3">
                      <div className="p-2 bg-gray-100 rounded-full">
                        <Calendar className="h-6 w-6 text-amber-600" />
                      </div>
                      <div>
                        <h4 className="font-medium">Fecha de Cocción</h4>
                        <p className="text-sm text-muted-foreground">
                          {batch.brewDate.toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4 border rounded-lg">
                    <h3 className="font-medium mb-2">Detalles de Producción</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Volumen producido</p>
                        <p className="font-medium">{batch.volumeProduced} litros</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Número de lote</p>
                        <p className="font-medium">{batch.batchNumber}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Volumen envasado</p>
                        <p className="font-medium">
                          {(
                            (batch.packagingDetails || []).reduce((total, detail) => {
                              const format = packagingFormats.find(f => f.id === detail.formatId);
                              return total + (format ? format.volume * detail.quantity : 0);
                            }, 0)
                          ).toFixed(2)} litros
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Volumen restante</p>
                        <p className="font-medium">
                          {(
                            batch.volumeProduced - 
                            (batch.packagingDetails || []).reduce((total, detail) => {
                              const format = packagingFormats.find(f => f.id === detail.formatId);
                              return total + (format ? format.volume * detail.quantity : 0);
                            }, 0)
                          ).toFixed(2)} litros
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div className="space-y-2">
                    <h3 className="font-medium">Notas</h3>
                    <p className="whitespace-pre-line">
                      {batch.notes || 'Sin notas adicionales para este lote.'}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
          
          {/* Packaging Details Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Detalles de Envasado</CardTitle>
                <CardDescription>Registro de productos envasados</CardDescription>
              </div>
              {!isEditing && (
                <Button variant="outline" size="sm" onClick={() => setIsPackagingDialogOpen(true)}>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Nuevo Registro
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {batch.packagingDetails && batch.packagingDetails.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Formato</TableHead>
                      <TableHead>Cantidad</TableHead>
                      <TableHead>Fecha</TableHead>
                      <TableHead>Vencimiento</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {batch.packagingDetails.map(detail => {
                      const format = findPackagingFormatById(detail.formatId);
                      return (
                        <TableRow key={detail.id}>
                          <TableCell className="font-medium">{format?.name || 'Desconocido'}</TableCell>
                          <TableCell>{detail.quantity} unid.</TableCell>
                          <TableCell>{detail.packagingDate?.toLocaleDateString()}</TableCell>
                          <TableCell>
                            {detail.expiryDate 
                              ? detail.expiryDate.toLocaleDateString() 
                              : 'No especificado'
                            }
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              ) : (
                <div className="py-8 text-center">
                  <Clock className="mx-auto h-8 w-8 text-muted-foreground mb-3" />
                  <p className="text-muted-foreground">
                    No hay registros de envasado para este lote aún.
                  </p>
                  {!isEditing && (
                    <Button 
                      variant="link"
                      onClick={() => setIsPackagingDialogOpen(true)}
                    >
                      Registrar envasado
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        
        {/* Sidebar */}
        <div className="space-y-6">
          {/* Beer Info Card */}
          <Card>
            <CardHeader>
              <CardTitle>Información de la Cerveza</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {beerVariety ? (
                <>
                  <div className="space-y-1">
                    <h3 className="font-medium">{beerVariety.name}</h3>
                    <p className="text-sm text-muted-foreground">{beerVariety.style}</p>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2 border rounded-md">
                      <p className="text-xs text-muted-foreground">ABV</p>
                      <p className="font-medium">{beerVariety.abv}%</p>
                    </div>
                    <div className="p-2 border rounded-md">
                      <p className="text-xs text-muted-foreground">IBU</p>
                      <p className="font-medium">{beerVariety.ibu}</p>
                    </div>
                    <div className="p-2 border rounded-md">
                      <p className="text-xs text-muted-foreground">Color</p>
                      <p className="font-medium">{beerVariety.color}</p>
                    </div>
                  </div>
                  
                  <p className="text-sm line-clamp-5">{beerVariety.description}</p>
                  
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => navigate(`/beers/${beerVariety.id}`)}
                  >
                    <Beer className="mr-2 h-4 w-4" />
                    Ver detalles de la cerveza
                  </Button>
                </>
              ) : (
                <div className="text-center py-4">
                  <p className="text-muted-foreground mb-2">No hay cerveza asociada</p>
                  {isEditing && (
                    <p className="text-sm text-muted-foreground">
                      Selecciona una cerveza en el formulario de edición.
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
          
          {/* Actions Card */}
          <Card>
            <CardHeader>
              <CardTitle>Acciones</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Button 
                  className="w-full" 
                  onClick={() => navigate('/packaging')}
                >
                  Ir a Envasado
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => navigate('/production')}
                >
                  Volver a Producción
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* Packaging Dialog */}
      <Dialog open={isPackagingDialogOpen} onOpenChange={setIsPackagingDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Registrar Envasado</DialogTitle>
            <DialogDescription>
              Agrega un registro de envasado para el lote {batch.batchNumber}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddPackaging}>
            {packagingError && (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{packagingError}</AlertDescription>
              </Alert>
            )}
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="formatId">Formato de Envase</Label>
                <Select 
                  value={newPackaging.formatId} 
                  onValueChange={(value) => setNewPackaging({...newPackaging, formatId: value})}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona un formato" />
                  </SelectTrigger>
                  <SelectContent>
                    {packagingFormats.map(format => (
                      <SelectItem key={format.id} value={format.id}>
                        {format.name} ({format.volume} L)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="quantity">Cantidad</Label>
                  <Input
                    id="quantity"
                    name="quantity"
                    type="number"
                    min="1"
                    value={newPackaging.quantity}
                    onChange={handlePackagingInputChange}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="packagingDate">Fecha de Envasado</Label>
                  <Input
                    id="packagingDate"
                    name="packagingDate"
                    type="date"
                    value={newPackaging.packagingDate instanceof Date 
                      ? newPackaging.packagingDate.toISOString().split('T')[0] 
                      : ''}
                    onChange={(e) => {
                      setNewPackaging({
                        ...newPackaging,
                        packagingDate: new Date(e.target.value)
                      });
                    }}
                    required
                  />
                </div>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="expiryDate">
                  Fecha de Vencimiento (opcional)
                </Label>
                <Input
                  id="expiryDate"
                  name="expiryDate"
                  type="date"
                  value={newPackaging.expiryDate instanceof Date 
                    ? newPackaging.expiryDate.toISOString().split('T')[0] 
                    : ''}
                  onChange={(e) => {
                    setNewPackaging({
                      ...newPackaging,
                      expiryDate: e.target.value ? new Date(e.target.value) : undefined
                    });
                  }}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit">Guardar Registro</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}