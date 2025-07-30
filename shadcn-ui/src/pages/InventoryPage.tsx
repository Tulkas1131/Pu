import { useState } from 'react';
import { useData } from '@/lib/data-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, AlertTriangle, Search, ArrowUp, ArrowDown } from 'lucide-react';
import { InventoryItem } from '@/lib/types';

export default function InventoryPage() {
  const { inventoryItems, addInventoryItem, updateInventoryItem, adjustInventoryQuantity } = useData();
  
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isAdjustDialogOpen, setIsAdjustDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  const [newItem, setNewItem] = useState<Omit<InventoryItem, 'id'>>({
    name: '',
    category: 'Grain',
    unit: '',
    inStockQuantity: 0,
    minimumStockLevel: 0,
    supplier: ''
  });
  
  const [adjustment, setAdjustment] = useState({
    itemId: '',
    quantity: 0,
    operation: 'add' as 'add' | 'subtract'
  });
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    setNewItem({
      ...newItem,
      [name]: type === 'number' ? parseFloat(value) : value
    });
  };
  
  const handleSelectChange = (name: string, value: string) => {
    setNewItem({
      ...newItem,
      [name]: value
    });
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addInventoryItem(newItem);
    setIsAddDialogOpen(false);
    setNewItem({
      name: '',
      category: 'Grain',
      unit: '',
      inStockQuantity: 0,
      minimumStockLevel: 0,
      supplier: ''
    });
  };
  
  const handleAdjustmentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (adjustment.itemId && adjustment.quantity > 0) {
      const finalQuantity = adjustment.operation === 'add' 
        ? adjustment.quantity 
        : -adjustment.quantity;
        
      adjustInventoryQuantity(adjustment.itemId, finalQuantity);
      setIsAdjustDialogOpen(false);
      setAdjustment({
        itemId: '',
        quantity: 0,
        operation: 'add'
      });
    }
  };
  
  // Filter items based on active tab and search term
  const filteredItems = inventoryItems.filter(item => {
    const matchesTab = activeTab === 'all' || item.category.toLowerCase() === activeTab.toLowerCase();
    const matchesSearch = searchTerm === '' || 
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      item.supplier.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesTab && matchesSearch;
  });
  
  // Sort by low stock first
  const sortedItems = [...filteredItems].sort((a, b) => {
    const aIsLow = a.inStockQuantity <= a.minimumStockLevel;
    const bIsLow = b.inStockQuantity <= b.minimumStockLevel;
    
    if (aIsLow && !bIsLow) return -1;
    if (!aIsLow && bIsLow) return 1;
    return a.name.localeCompare(b.name);
  });
  
  const getLowStockStatus = (item: InventoryItem) => {
    if (item.inStockQuantity <= 0) {
      return { status: 'Agotado', color: 'bg-red-100 text-red-800' };
    }
    if (item.inStockQuantity <= item.minimumStockLevel) {
      return { status: 'Bajo', color: 'bg-yellow-100 text-yellow-800' };
    }
    return { status: 'OK', color: 'bg-green-100 text-green-800' };
  };
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inventario</h1>
          <p className="text-muted-foreground">
            Gestiona el inventario de materias primas e insumos.
          </p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Ítem
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Agregar Nuevo Ítem</DialogTitle>
              <DialogDescription>
                Registra un nuevo ítem en el inventario de tu cervecería.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Nombre</Label>
                  <Input
                    id="name"
                    name="name"
                    value={newItem.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="category">Categoría</Label>
                    <Select 
                      value={newItem.category} 
                      onValueChange={(value) => handleSelectChange('category', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona una categoría" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Grain">Malta</SelectItem>
                        <SelectItem value="Hop">Lúpulo</SelectItem>
                        <SelectItem value="Yeast">Levadura</SelectItem>
                        <SelectItem value="Adjunct">Adjunto</SelectItem>
                        <SelectItem value="Packaging">Envasado</SelectItem>
                        <SelectItem value="Chemical">Químico</SelectItem>
                        <SelectItem value="Other">Otro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="unit">Unidad</Label>
                    <Input
                      id="unit"
                      name="unit"
                      value={newItem.unit}
                      onChange={handleInputChange}
                      required
                      placeholder="kg, g, L, unid."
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
                      value={newItem.inStockQuantity}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="minimumStockLevel">Nivel Mínimo</Label>
                    <Input
                      id="minimumStockLevel"
                      name="minimumStockLevel"
                      type="number"
                      min="0"
                      value={newItem.minimumStockLevel}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="supplier">Proveedor</Label>
                  <Input
                    id="supplier"
                    name="supplier"
                    value={newItem.supplier}
                    onChange={handleInputChange}
                    placeholder="Opcional"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">Guardar Ítem</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      
      {/* Search and filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-grow">
          <Search className="absolute left-2 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nombre o proveedor..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
        
        {/* Tabs for filtering items */}
        <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab} className="w-full md:w-auto">
          <TabsList className="grid grid-cols-3 md:grid-cols-7 w-full md:w-auto">
            <TabsTrigger value="all">Todos</TabsTrigger>
            <TabsTrigger value="grain">Maltas</TabsTrigger>
            <TabsTrigger value="hop">Lúpulos</TabsTrigger>
            <TabsTrigger value="yeast">Levaduras</TabsTrigger>
            <TabsTrigger value="adjunct">Adjuntos</TabsTrigger>
            <TabsTrigger value="packaging">Envasado</TabsTrigger>
            <TabsTrigger value="chemical">Químicos</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      
      {/* Inventory Table */}
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Inventario {activeTab !== 'all' && `- ${activeTab}`}</CardTitle>
        </CardHeader>
        <CardContent>
          {sortedItems.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Categoría</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Mínimo</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Proveedor</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedItems.map(item => {
                  const { status, color } = getLowStockStatus(item);
                  
                  return (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell>
                        {item.category === 'Grain' && 'Malta'}
                        {item.category === 'Hop' && 'Lúpulo'}
                        {item.category === 'Yeast' && 'Levadura'}
                        {item.category === 'Adjunct' && 'Adjunto'}
                        {item.category === 'Packaging' && 'Envasado'}
                        {item.category === 'Chemical' && 'Químico'}
                        {item.category === 'Other' && 'Otro'}
                      </TableCell>
                      <TableCell>
                        {item.inStockQuantity} {item.unit}
                      </TableCell>
                      <TableCell>{item.minimumStockLevel} {item.unit}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`${color}`}>
                          {status}
                          {item.inStockQuantity <= item.minimumStockLevel && (
                            <AlertTriangle className="ml-1 h-3 w-3" />
                          )}
                        </Badge>
                      </TableCell>
                      <TableCell>{item.supplier || '-'}</TableCell>
                      <TableCell className="text-right">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => {
                            setAdjustment({
                              itemId: item.id,
                              quantity: 0,
                              operation: 'add'
                            });
                            setIsAdjustDialogOpen(true);
                          }}
                        >
                          Ajustar
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <div className="py-8 text-center">
              <p className="text-muted-foreground">
                {searchTerm 
                  ? 'No se encontraron ítems que coincidan con la búsqueda.' 
                  : 'No hay ítems registrados en esta categoría.'}
              </p>
              <Button 
                variant="link" 
                className="mt-2"
                onClick={() => setIsAddDialogOpen(true)}
              >
                Agregar un nuevo ítem
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Adjustment Dialog */}
      <Dialog open={isAdjustDialogOpen} onOpenChange={setIsAdjustDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Ajustar Inventario</DialogTitle>
            <DialogDescription>
              Registra entradas o salidas de inventario.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAdjustmentSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label>Ítem</Label>
                <div className="font-medium">
                  {inventoryItems.find(i => i.id === adjustment.itemId)?.name || 'Ítem seleccionado'}
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="operation">Operación</Label>
                <div className="flex space-x-2">
                  <Button 
                    type="button"
                    variant={adjustment.operation === 'add' ? "default" : "outline"}
                    className="flex-1"
                    onClick={() => setAdjustment({...adjustment, operation: 'add'})}
                  >
                    <ArrowUp className="mr-2 h-4 w-4" />
                    Entrada
                  </Button>
                  <Button 
                    type="button"
                    variant={adjustment.operation === 'subtract' ? "default" : "outline"}
                    className="flex-1"
                    onClick={() => setAdjustment({...adjustment, operation: 'subtract'})}
                  >
                    <ArrowDown className="mr-2 h-4 w-4" />
                    Salida
                  </Button>
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="quantity">Cantidad</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={adjustment.quantity}
                  onChange={(e) => setAdjustment({
                    ...adjustment,
                    quantity: parseFloat(e.target.value)
                  })}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  {inventoryItems.find(i => i.id === adjustment.itemId)?.unit || 'unidades'}
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button type="submit">Confirmar Ajuste</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}