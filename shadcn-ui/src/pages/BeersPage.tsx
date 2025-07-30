import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '@/lib/data-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Beer, Plus, Edit, Trash2 } from 'lucide-react';
import { BeerVariety } from '@/lib/types';

export default function BeersPage() {
  const { beerVarieties, addBeerVariety, deleteBeerVariety } = useData();
  const navigate = useNavigate();
  
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newBeer, setNewBeer] = useState<Omit<BeerVariety, 'id' | 'createdAt'>>({
    name: '',
    description: '',
    style: '',
    abv: 0,
    ibu: 0,
    color: ''
  });
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setNewBeer({
      ...newBeer,
      [name]: name === 'abv' || name === 'ibu' ? parseFloat(value) : value
    });
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addBeerVariety(newBeer);
    setIsAddDialogOpen(false);
    setNewBeer({
      name: '',
      description: '',
      style: '',
      abv: 0,
      ibu: 0,
      color: ''
    });
  };
  
  const confirmDelete = (id: string, name: string) => {
    if (window.confirm(`¿Estás seguro de eliminar "${name}"?`)) {
      deleteBeerVariety(id);
    }
  };
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Cervezas</h1>
          <p className="text-muted-foreground">
            Gestiona las variedades de cerveza producidas.
          </p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Agregar Cerveza
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Agregar Nueva Cerveza</DialogTitle>
              <DialogDescription>
                Completa los detalles para agregar una nueva variedad de cerveza.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Nombre</Label>
                  <Input
                    id="name"
                    name="name"
                    value={newBeer.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="style">Estilo</Label>
                  <Input
                    id="style"
                    name="style"
                    value={newBeer.style}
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
                      value={newBeer.abv}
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
                      value={newBeer.ibu}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="color">Color</Label>
                    <Input
                      id="color"
                      name="color"
                      value={newBeer.color}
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
                    value={newBeer.description}
                    onChange={handleInputChange}
                    className="min-h-[100px]"
                    required
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">Guardar Cerveza</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      
      {/* Beer Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {beerVarieties.length > 0 ? (
          beerVarieties.map(beer => (
            <Card key={beer.id} className="overflow-hidden">
              <CardHeader className="relative pb-2">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-xl">{beer.name}</CardTitle>
                  <div className="flex gap-2">
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => navigate(`/beers/${beer.id}`)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="text-red-500 hover:text-red-700"
                      onClick={() => confirmDelete(beer.id, beer.name)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">{beer.style}</p>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4 mb-4">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">ABV</p>
                    <p className="font-medium">{beer.abv}%</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">IBU</p>
                    <p className="font-medium">{beer.ibu}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Color</p>
                    <p className="font-medium">{beer.color}</p>
                  </div>
                </div>
                <p className="text-sm line-clamp-3">{beer.description}</p>
              </CardContent>
              <CardFooter className="pt-0 bg-yellow-50">
                <Button 
                  variant="ghost" 
                  className="w-full text-amber-800"
                  onClick={() => navigate(`/beers/${beer.id}`)}
                >
                  <Beer className="mr-2 h-4 w-4" />
                  Ver detalles
                </Button>
              </CardFooter>
            </Card>
          ))
        ) : (
          <div className="col-span-full flex flex-col items-center justify-center p-12 border rounded-lg bg-gray-50">
            <Beer className="h-16 w-16 text-yellow-500 mb-4" />
            <h3 className="text-lg font-medium mb-2">Sin variedades registradas</h3>
            <p className="text-center text-muted-foreground mb-4">
              No hay variedades de cerveza registradas. Añade tu primera cerveza para empezar.
            </p>
            <Button onClick={() => setIsAddDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Agregar Cerveza
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}