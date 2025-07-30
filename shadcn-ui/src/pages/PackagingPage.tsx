import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '@/lib/data-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeftRight, Package, Plus, Truck, RefreshCcw } from 'lucide-react';
import { PackagingFormat } from '@/lib/types';

export default function PackagingPage() {
  const { packagingFormats, addPackagingFormat, updatePackagingFormat } = useData();
  const navigate = useNavigate();
  
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEmptyReturnDialogOpen, setIsEmptyReturnDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('all');
  
  const [newFormat, setNewFormat] = useState<Omit<PackagingFormat, 'id'>>({
    name: '',
    type: 'Can',
    volume: 0,
    isReturnable: false,
    inStockQuantity: 0,
    emptyQuantity: 0
  });
  
  const [emptyReturn, setEmptyReturn] = useState({
    formatId: '',
    quantity: 0
  });
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setNewFormat({
      ...newFormat,
      [name]: type === 'checkbox' 
        ? checked 
        : type === 'number' 
          ? parseFloat(value) 
          : value
    });
  };
  
  const handleSelectChange = (name: string, value: string) => {
    setNewFormat({
      ...newFormat,
      [name]: value
    });
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addPackagingFormat(newFormat);
    setIsAddDialogOpen(false);
    setNewFormat({
      name: '',
      type: 'Can',
      volume: 0,
      isReturnable: false,
      inStockQuantity: 0,
      emptyQuantity: 0
    });
  };
  
  const handleReturnSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (emptyReturn.formatId && emptyReturn.quantity > 0) {
      const format = packagingFormats.find(f => f.id === emptyReturn.formatId);
      if (format && format.isReturnable) {
        updatePackagingFormat(emptyReturn.formatId, {
          emptyQuantity: (format.emptyQuantity || 0) + emptyReturn.quantity
        });
        setIsEmptyReturnDialogOpen(false);
        setEmptyReturn({
          formatId: '',
          quantity: 0
        });
      }
    }
  };
  
  // Filter formats based on active tab
  const filteredFormats = packagingFormats.filter(format => {
    if (activeTab === 'all') return true;
    if (activeTab === 'cans') return format.type === 'Can';
    if (activeTab === 'kegs') return format.type === 'Keg';
    if (activeTab === 'bottles') return format.type === 'Bottle';
    if (activeTab === 'pet') return format.type === 'PET';
    return true;
  });
  
  // Get returnable formats
  const returnableFormats = packagingFormats.filter(format => format.isReturnable);
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Envasado</h1>
          <p className="text-muted-foreground">
            Gestiona los formatos de envasado y el inventario de envases.
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isEmptyReturnDialogOpen} onOpenChange={setIsEmptyReturnDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <ArrowLeftRight className="mr-2 h-4 w-4" />
                Retorno de Envases
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Registrar Retorno de Envases</DialogTitle>
                <DialogDescription>
                  Registra el retorno de envases reutilizables.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleReturnSubmit}>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="formatId">Formato de Envase</Label>
                    <Select 
                      value={emptyReturn.formatId} 
                      onValueChange={(value) => setEmptyReturn({...emptyReturn, formatId: value})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona un formato" />
                      </SelectTrigger>
                      <SelectContent>
                        {returnableFormats.map(format => (
                          <SelectItem key={format.id} value={format.id}>
                            {format.name} ({format.volume} L)
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {returnableFormats.length === 0 && (
                      <p className="text-xs text-muted-foreground">
                        No hay formatos retornables registrados.
                      </p>
                    )}
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="quantity">Cantidad</Label>
                    <Input
                      id="quantity"
                      type="number"
                      min="1"
                      value={emptyReturn.quantity}
                      onChange={(e) => setEmptyReturn({
                        ...emptyReturn,
                        quantity: parseInt(e.target.value)
                      })}
                      required
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button 
                    type="submit" 
                    disabled={returnableFormats.length === 0}
                  >
                    Registrar Retorno
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
          
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Nuevo Formato
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Agregar Nuevo Formato</DialogTitle>
                <DialogDescription>
                  Registra un nuevo formato de envasado para tus cervezas.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit}>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="name">Nombre</Label>
                    <Input
                      id="name"
                      name="name"
                      value={newFormat.name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="type">Tipo</Label>
                      <Select 
                        value={newFormat.type} 
                        onValueChange={(value) => handleSelectChange('type', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona un tipo" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Can">Lata</SelectItem>
                          <SelectItem value="Bottle">Botella</SelectItem>
                          <SelectItem value="Keg">Barril</SelectItem>
                          <SelectItem value="PET">PET</SelectItem>
                          <SelectItem value="Other">Otro</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="volume">Volumen (L)</Label>
                      <Input
                        id="volume"
                        name="volume"
                        type="number"
                        min="0"
                        step="0.001"
                        value={newFormat.volume}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="inStockQuantity">Cantidad en Stock</Label>
                      <Input
                        id="inStockQuantity"
                        name="inStockQuantity"
                        type="number"
                        min="0"
                        value={newFormat.inStockQuantity}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="flex items-center space-x-2 pt-8">
                      <input
                        type="checkbox"
                        id="isReturnable"
                        name="isReturnable"
                        checked={newFormat.isReturnable}
                        onChange={handleInputChange}
                        className="h-4 w-4 rounded border-gray-300"
                      />
                      <Label htmlFor="isReturnable" className="font-normal">
                        Es retornable
                      </Label>
                    </div>
                  </div>
                  {newFormat.isReturnable && (
                    <div className="grid gap-2">
                      <Label htmlFor="emptyQuantity">Cantidad de Vacíos</Label>
                      <Input
                        id="emptyQuantity"
                        name="emptyQuantity"
                        type="number"
                        min="0"
                        value={newFormat.emptyQuantity}
                        onChange={handleInputChange}
                      />
                    </div>
                  )}
                </div>
                <DialogFooter>
                  <Button type="submit">Guardar Formato</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      
      {/* Tabs for filtering formats */}
      <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-5 w-full md:w-auto">
          <TabsTrigger value="all">Todos</TabsTrigger>
          <TabsTrigger value="cans">Latas</TabsTrigger>
          <TabsTrigger value="bottles">Botellas</TabsTrigger>
          <TabsTrigger value="kegs">Barriles</TabsTrigger>
          <TabsTrigger value="pet">PET</TabsTrigger>
        </TabsList>
      </Tabs>
      
      {/* Packaging Formats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredFormats.length > 0 ? (
          filteredFormats.map(format => {
            // Map type to icon and color
            const typeInfo = {
              'Can': { icon: <Package className="h-5 w-5" />, bgColor: 'bg-blue-50', textColor: 'text-blue-600' },
              'Bottle': { icon: <Package className="h-5 w-5" />, bgColor: 'bg-green-50', textColor: 'text-green-600' },
              'Keg': { icon: <Package className="h-5 w-5" />, bgColor: 'bg-amber-50', textColor: 'text-amber-600' },
              'PET': { icon: <Package className="h-5 w-5" />, bgColor: 'bg-purple-50', textColor: 'text-purple-600' },
              'Other': { icon: <Package className="h-5 w-5" />, bgColor: 'bg-gray-50', textColor: 'text-gray-600' }
            };
            
            const { icon, bgColor, textColor } = typeInfo[format.type] || typeInfo['Other'];
            
            return (
              <Card key={format.id}>
                <CardHeader className={`${bgColor} pb-2`}>
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-lg">{format.name}</CardTitle>
                    <div className={`p-2 rounded-full ${bgColor} ${textColor}`}>
                      {icon}
                    </div>
                  </div>
                  <CardDescription className={textColor}>
                    {format.volume} litros • {format.type === 'Can' ? 'Lata' : 
                     format.type === 'Bottle' ? 'Botella' : 
                     format.type === 'Keg' ? 'Barril' : 
                     format.type === 'PET' ? 'PET' : 'Otro'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-4">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-sm text-muted-foreground">Disponible</p>
                        <p className="font-bold text-lg">{format.inStockQuantity} unid.</p>
                      </div>
                      {format.isReturnable && (
                        <div>
                          <p className="text-sm text-muted-foreground">Vacíos</p>
                          <p className="font-bold text-lg">{format.emptyQuantity || 0} unid.</p>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex justify-between">
                      {format.isReturnable ? (
                        <div className="flex items-center">
                          <RefreshCcw className="mr-1 h-4 w-4 text-green-600" />
                          <span className="text-sm text-green-600">Retornable</span>
                        </div>
                      ) : (
                        <div className="flex items-center">
                          <span className="text-sm text-muted-foreground">No retornable</span>
                        </div>
                      )}
                      
                      {format.isReturnable && (
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className="text-muted-foreground"
                          onClick={() => {
                            setEmptyReturn({
                              formatId: format.id,
                              quantity: 0
                            });
                            setIsEmptyReturnDialogOpen(true);
                          }}
                        >
                          <Truck className="mr-1 h-3 w-3" />
                          Retorno
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        ) : (
          <div className="col-span-full flex flex-col items-center justify-center p-12 border rounded-lg bg-gray-50">
            <Package className="h-16 w-16 text-yellow-500 mb-4" />
            <h3 className="text-lg font-medium mb-2">Sin formatos registrados</h3>
            <p className="text-center text-muted-foreground mb-4">
              {activeTab === 'all' 
                ? 'No hay formatos de envasado registrados. Añade tu primer formato para empezar.'
                : 'No hay formatos de envasado que coincidan con el filtro actual.'}
            </p>
            <Button onClick={() => setIsAddDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Agregar Formato
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}