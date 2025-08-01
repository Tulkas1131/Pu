import { useState, useEffect } from 'react';
import { useDb } from '@/lib/db-context';
import { ArticuloInventario } from '@/lib/repositorios/inventario-repositorio';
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
  const {
    articulosInventario,
    cargando,
    error,
    agregarArticuloInventario,
    actualizarArticuloInventario,
    eliminarArticuloInventario,
    ajustarStock,
    obtenerArticulosPorCategoria,
    obtenerArticulosBajoStock
  } = useDb();
  
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isAdjustDialogOpen, setIsAdjustDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  const [nuevoArticulo, setNuevoArticulo] = useState<Omit<ArticuloInventario, 'id' | 'fecha_creacion'>>({
    nombre: '',
    categoria: 'Granos',
    unidad: 'kg',
    cantidad_en_stock: 0,
    nivel_minimo_stock: 0,
    proveedor: ''
  });
  
  const [ajuste, setAjuste] = useState({
    articuloId: '',
    cantidad: 0,
    operacion: 'sumar' as 'sumar' | 'restar'
  });
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    setNuevoArticulo(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) || 0 : value
    }));
  };
  
  const handleSelectChange = (name: string, value: string) => {
    setNuevoArticulo(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await agregarArticuloInventario(nuevoArticulo);
      setNuevoArticulo({
        nombre: '',
        categoria: 'Granos',
        unidad: 'kg',
        cantidad_en_stock: 0,
        nivel_minimo_stock: 0,
        proveedor: ''
      });
      setIsAddDialogOpen(false);
    } catch (error) {
      console.error('Error al agregar artículo:', error);
      // Aquí podrías mostrar un mensaje de error al usuario
    }
  };

  const handleAjusteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { articuloId, cantidad, operacion } = ajuste;
    const cantidadAjuste = operacion === 'sumar' ? cantidad : -cantidad;
    
    try {
      await ajustarStock(articuloId, cantidadAjuste);
      setAjuste({ articuloId: '', cantidad: 0, operacion: 'sumar' });
      setIsAdjustDialogOpen(false);
    } catch (error) {
      console.error('Error al ajustar el stock:', error);
      // Aquí podrías mostrar un mensaje de error al usuario
    }
  };
  
  // Filtrar artículos según la pestaña activa y el término de búsqueda
  const obtenerArticulosFiltrados = () => {
    let items = [...articulosInventario];
    
    // Filtrar por categoría
    if (activeTab !== 'all') {
      items = items.filter(item => item.categoria === activeTab);
    }
    
    // Filtrar por término de búsqueda
    if (searchTerm) {
      const termino = searchTerm.toLowerCase();
      items = items.filter(item => 
        item.nombre.toLowerCase().includes(termino) || 
        (item.proveedor?.toLowerCase().includes(termino) ?? false)
      );
    }
    
    // Ordenar por stock bajo primero
    return items.sort((a, b) => {
      const aIsLow = a.cantidad_en_stock <= a.nivel_minimo_stock;
      const bIsLow = b.cantidad_en_stock <= b.nivel_minimo_stock;
      
      if (aIsLow && !bIsLow) return -1;
      if (!aIsLow && bIsLow) return 1;
      return a.nombre.localeCompare(b.nombre);
    });
  };
  
  const articulosFiltrados = obtenerArticulosFiltrados();
  
  const getEstadoStock = (articulo: ArticuloInventario) => {
    if (articulo.cantidad_en_stock <= 0) {
      return { estado: 'Agotado', color: 'bg-red-100 text-red-800' };
    }
    if (articulo.cantidad_en_stock <= articulo.nivel_minimo_stock) {
      return { estado: 'Bajo', color: 'bg-yellow-100 text-yellow-800' };
    }
    return { estado: 'OK', color: 'bg-green-100 text-green-800' };
  };

  // Mostrar estado de carga
  if (cargando) {
    return (
      <div className="flex justify-center items-center h-64">
        <p>Cargando inventario...</p>
      </div>
    );
  }

  // Mostrar mensaje de error si hay un problema al cargar
  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-md">
        <p>Error al cargar el inventario: {error}</p>
      </div>
    );
  }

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
              <DialogTitle>Agregar nuevo ítem</DialogTitle>
              <DialogDescription>
                Completa la información del nuevo ítem de inventario.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="nombre">Nombre</Label>
                  <Input
                    id="nombre"
                    name="nombre"
                    value={nuevoArticulo.nombre}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="categoria">Categoría</Label>
                  <Select 
                    value={nuevoArticulo.categoria} 
                    onValueChange={(value) => handleSelectChange('categoria', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona una categoría" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Granos">Granos</SelectItem>
                      <SelectItem value="Lúpulos">Lúpulos</SelectItem>
                      <SelectItem value="Levaduras">Levaduras</SelectItem>
                      <SelectItem value="Aditivos">Aditivos</SelectItem>
                      <SelectItem value="Envases">Envases</SelectItem>
                      <SelectItem value="Otros">Otros</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="unidad">Unidad</Label>
                    <Input
                      id="unidad"
                      name="unidad"
                      value={nuevoArticulo.unidad}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="cantidad_en_stock">Cantidad en stock</Label>
                    <Input
                      id="cantidad_en_stock"
                      name="cantidad_en_stock"
                      type="number"
                      min="0"
                      step="0.01"
                      value={nuevoArticulo.cantidad_en_stock}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="nivel_minimo_stock">Nivel mínimo de stock</Label>
                  <Input
                    id="nivel_minimo_stock"
                    name="nivel_minimo_stock"
                    type="number"
                    min="0"
                    step="0.01"
                    value={nuevoArticulo.nivel_minimo_stock}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="proveedor">Proveedor</Label>
                  <Input
                    id="proveedor"
                    name="proveedor"
                    value={nuevoArticulo.proveedor || ''}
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
            <TabsTrigger value="Granos">Granos</TabsTrigger>
            <TabsTrigger value="Lúpulos">Lúpulos</TabsTrigger>
            <TabsTrigger value="Levaduras">Levaduras</TabsTrigger>
            <TabsTrigger value="Aditivos">Aditivos</TabsTrigger>
            <TabsTrigger value="Envases">Envases</TabsTrigger>
            <TabsTrigger value="Otros">Otros</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      
      {/* Inventory Table */}
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Inventario {activeTab !== 'all' && `- ${activeTab}`}</CardTitle>
        </CardHeader>
        <CardContent>
          {articulosFiltrados.length > 0 ? (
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
                {articulosFiltrados.map(articulo => {
                  const { estado, color } = getEstadoStock(articulo);
                  
                  return (
                    <TableRow key={articulo.id}>
                      <TableCell className="font-medium">{articulo.nombre}</TableCell>
                      <TableCell>{articulo.categoria}</TableCell>
                      <TableCell>
                        {articulo.cantidad_en_stock} {articulo.unidad}
                      </TableCell>
                      <TableCell>{articulo.nivel_minimo_stock} {articulo.unidad}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`${color}`}>
                          {estado}
                          {articulo.cantidad_en_stock <= articulo.nivel_minimo_stock && (
                            <AlertTriangle className="ml-1 h-3 w-3" />
                          )}
                        </Badge>
                      </TableCell>
                      <TableCell>{articulo.proveedor || '-'}</TableCell>
                      <TableCell className="text-right">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => {
                            setAjuste({
                              articuloId: articulo.id,
                              cantidad: 0,
                              operacion: 'sumar'
                            });
                            setIsAdjustDialogOpen(true);
                          }}
                        >
                          Ajustar Stock
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                {searchTerm 
                  ? 'No se encontraron artículos que coincidan con la búsqueda.'
                  : 'No hay artículos en el inventario. Agrega tu primer artículo para comenzar.'}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Diálogo de Ajuste de Stock */}
      <Dialog open={isAdjustDialogOpen} onOpenChange={setIsAdjustDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ajustar Stock</DialogTitle>
            <DialogDescription>
              Actualiza la cantidad de inventario para este artículo.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAjusteSubmit}>
            <div className="grid gap-4 py-4">
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <Label htmlFor="ajustarCantidad">Cantidad</Label>
                  <Input
                    id="ajustarCantidad"
                    type="number"
                    min="0"
                    step="0.01"
                    value={ajuste.cantidad || ''}
                    onChange={(e) => setAjuste({
                      ...ajuste,
                      cantidad: parseFloat(e.target.value) || 0
                    })}
                    required
                  />
                </div>
                <div className="pt-5">
                  <Select
                    value={ajuste.operacion}
                    onValueChange={(value: 'sumar' | 'restar') => 
                      setAjuste({...ajuste, operacion: value})}
                  >
                    <SelectTrigger className="w-[120px]">
                      <SelectValue placeholder="Operación" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sumar">Agregar</SelectItem>
                      <SelectItem value="restar">Restar</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="submit">Aplicar Ajuste</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}