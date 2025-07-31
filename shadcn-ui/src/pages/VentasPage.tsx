import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useData } from "@/lib/data-context";
import { SaleItem, Sale } from "@/lib/types";
import { findBeerVarietyById, findPackagingFormatById, findCustomerById, getSaleStatusName } from "@/lib/mock-data";

const VentasPage = () => {
  const navigate = useNavigate();
  const {
    sales,
    customers,
    beerVarieties,
    packagingFormats,
    addSale,
    updateSale,
    deleteSale,
    updateSaleStatus,
  } = useData();

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newSale, setNewSale] = useState<{
    customerId: string;
    saleNumber: string;
    date: string;
    status: Sale["status"];
    notes: string;
    items: Array<{
      productId: string;
      productType: 'Beer';
      formatId: string;
      quantity: number;
      unitPrice: number;
      subtotal: number;
    }>;
  }>({
    customerId: "",
    saleNumber: `V${sales.length + 1}-${new Date().getFullYear()}`,
    date: new Date().toISOString().split("T")[0],
    status: "Pending",
    notes: "",
    items: [
      {
        productId: "",
        productType: "Beer",
        formatId: "",
        quantity: 1,
        unitPrice: 0,
        subtotal: 0,
      },
    ],
  });

  const calculateTotal = () => {
    return newSale.items.reduce((sum, item) => sum + item.subtotal, 0);
  };

  const addSaleItem = () => {
    setNewSale({
      ...newSale,
      items: [
        ...newSale.items,
        {
          productId: "",
          productType: "Beer",
          formatId: "",
          quantity: 1,
          unitPrice: 0,
          subtotal: 0,
        },
      ],
    });
  };

  const updateSaleItem = (index: number, field: string, value: string | number) => {
    const updatedItems = [...newSale.items];
    updatedItems[index] = {
      ...updatedItems[index],
      [field]: value,
    };

    // Calculate subtotal
    if (field === "quantity" || field === "unitPrice") {
      updatedItems[index].subtotal =
        updatedItems[index].quantity * updatedItems[index].unitPrice;
    }

    setNewSale({
      ...newSale,
      items: updatedItems,
    });
  };

  const removeSaleItem = (index: number) => {
    if (newSale.items.length === 1) {
      return;
    }

    const updatedItems = newSale.items.filter((_, i) => i !== index);
    setNewSale({
      ...newSale,
      items: updatedItems,
    });
  };

  const handleSubmitSale = () => {
    const sale: Omit<Sale, 'id'> = {
      customerId: newSale.customerId,
      saleNumber: newSale.saleNumber,
      date: new Date(newSale.date),
      status: newSale.status,
      notes: newSale.notes,
      items: newSale.items.map(item => ({
        id: '',
        saleId: '',
        ...item
      })),
      totalAmount: calculateTotal()
    };
    
    addSale(sale);
    resetNewSaleForm();
    setIsAddDialogOpen(false);
  };

  const resetNewSaleForm = () => {
    setNewSale({
      customerId: "",
      saleNumber: `V${sales.length + 1}-${new Date().getFullYear()}`,
      date: new Date().toISOString().split("T")[0],
      status: "Pending",
      notes: "",
      items: [
        {
          productId: "",
          productType: "Beer",
          formatId: "",
          quantity: 1,
          unitPrice: 0,
          subtotal: 0,
        },
      ],
    });
  };

  const handleDeleteSale = (id: string) => {
    if (confirm("¿Estás seguro de que deseas eliminar esta venta?")) {
      deleteSale(id);
    }
  };

  const handleViewCustomer = (customerId: string) => {
    navigate(`/clientes/${customerId}`);
  };

  const getSaleBadgeVariant = (status: string) => {
    switch (status) {
      case 'Paid':
        return 'default';
      case 'Delivered':
        return 'secondary';
      case 'Pending':
        return 'outline';
      case 'Cancelled':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Gestión de Ventas</h1>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>Nueva Venta</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Registrar Nueva Venta</DialogTitle>
              <DialogDescription>
                Complete los datos de la venta
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="customer" className="text-right">
                  Cliente
                </Label>
                <Select
                  value={newSale.customerId}
                  onValueChange={(value) =>
                    setNewSale({ ...newSale, customerId: value })
                  }
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Seleccionar cliente" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map((customer) => (
                      <SelectItem key={customer.id} value={customer.id}>
                        {customer.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="saleNumber" className="text-right">
                  Número de Venta
                </Label>
                <Input
                  id="saleNumber"
                  value={newSale.saleNumber}
                  onChange={(e) =>
                    setNewSale({ ...newSale, saleNumber: e.target.value })
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="date" className="text-right">
                  Fecha
                </Label>
                <Input
                  id="date"
                  type="date"
                  value={newSale.date}
                  onChange={(e) =>
                    setNewSale({ ...newSale, date: e.target.value })
                  }
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="status" className="text-right">
                  Estado
                </Label>
                <Select
                  value={newSale.status}
                  onValueChange={(value) =>
                    setNewSale({ ...newSale, status: value as Sale["status"] })
                  }
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Seleccionar estado" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pending">Pendiente</SelectItem>
                    <SelectItem value="Delivered">Entregado</SelectItem>
                    <SelectItem value="Paid">Pagado</SelectItem>
                    <SelectItem value="Cancelled">Cancelado</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="mt-4">
                <div className="flex justify-between items-center mb-2">
                  <Label>Productos</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addSaleItem}>
                    Agregar Producto
                  </Button>
                </div>

                {newSale.items.map((item, index) => (
                  <div key={index} className="grid grid-cols-12 gap-2 mb-3 items-end">
                    <div className="col-span-3">
                      <Label htmlFor={`product-${index}`} className="text-xs">
                        Producto
                      </Label>
                      <Select
                        value={item.productId}
                        onValueChange={(value) =>
                          updateSaleItem(index, "productId", value)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar" />
                        </SelectTrigger>
                        <SelectContent>
                          {beerVarieties.map((beer) => (
                            <SelectItem key={beer.id} value={beer.id}>
                              {beer.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="col-span-3">
                      <Label htmlFor={`format-${index}`} className="text-xs">
                        Formato
                      </Label>
                      <Select
                        value={item.formatId}
                        onValueChange={(value) =>
                          updateSaleItem(index, "formatId", value)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar" />
                        </SelectTrigger>
                        <SelectContent>
                          {packagingFormats.map((format) => (
                            <SelectItem key={format.id} value={format.id}>
                              {format.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="col-span-2">
                      <Label htmlFor={`quantity-${index}`} className="text-xs">
                        Cantidad
                      </Label>
                      <Input
                        id={`quantity-${index}`}
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) =>
                          updateSaleItem(index, "quantity", parseInt(e.target.value) || 0)
                        }
                      />
                    </div>

                    <div className="col-span-2">
                      <Label htmlFor={`price-${index}`} className="text-xs">
                        Precio
                      </Label>
                      <Input
                        id={`price-${index}`}
                        type="number"
                        value={item.unitPrice}
                        onChange={(e) =>
                          updateSaleItem(index, "unitPrice", parseFloat(e.target.value) || 0)
                        }
                      />
                    </div>

                    <div className="col-span-1 text-right">
                      <p className="text-xs text-muted-foreground mb-1">Subtotal</p>
                      <p>{formatCurrency(item.subtotal)}</p>
                    </div>

                    <div className="col-span-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeSaleItem(index)}
                        disabled={newSale.items.length === 1}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-trash" viewBox="0 0 16 16">
                          <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0z"/>
                          <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4zM2.5 3h11V2h-11z"/>
                        </svg>
                      </Button>
                    </div>
                  </div>
                ))}

                <div className="flex justify-end mt-2">
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Total</p>
                    <p className="text-xl font-bold">{formatCurrency(calculateTotal())}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-4 items-center gap-4 mt-4">
                <Label htmlFor="notes" className="text-right">
                  Notas
                </Label>
                <Textarea
                  id="notes"
                  value={newSale.notes}
                  onChange={(e) =>
                    setNewSale({ ...newSale, notes: e.target.value })
                  }
                  className="col-span-3"
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleSubmitSale} disabled={!newSale.customerId || newSale.items.some(item => !item.productId || !item.formatId)}>
                Registrar Venta
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Listado de Ventas</CardTitle>
          <CardDescription>
            {sales.length} ventas registradas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Número</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Productos</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sales.map((sale) => {
                const customer = findCustomerById(sale.customerId);
                
                return (
                  <TableRow key={sale.id}>
                    <TableCell>{sale.saleNumber}</TableCell>
                    <TableCell>
                      <Button variant="link" className="p-0 h-auto" onClick={() => handleViewCustomer(sale.customerId)}>
                        {customer ? customer.name : "Cliente desconocido"}
                      </Button>
                    </TableCell>
                    <TableCell>
                      {format(new Date(sale.date), "dd/MM/yyyy")}
                    </TableCell>
                    <TableCell>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="link" className="p-0 h-auto">
                            {sale.items.length} productos
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[600px]">
                          <DialogHeader>
                            <DialogTitle>Detalle de Productos</DialogTitle>
                            <DialogDescription>
                              Venta {sale.saleNumber} - {format(new Date(sale.date), "dd/MM/yyyy")}
                            </DialogDescription>
                          </DialogHeader>
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Producto</TableHead>
                                <TableHead>Formato</TableHead>
                                <TableHead>Cantidad</TableHead>
                                <TableHead className="text-right">Precio U.</TableHead>
                                <TableHead className="text-right">Subtotal</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {sale.items.map((item) => {
                                const beer = item.productType === 'Beer' ? findBeerVarietyById(item.productId) : null;
                                const format = item.formatId ? findPackagingFormatById(item.formatId) : null;
                                
                                return (
                                  <TableRow key={item.id}>
                                    <TableCell>{beer ? beer.name : 'Producto desconocido'}</TableCell>
                                    <TableCell>{format ? format.name : 'N/A'}</TableCell>
                                    <TableCell>{item.quantity}</TableCell>
                                    <TableCell className="text-right">{formatCurrency(item.unitPrice)}</TableCell>
                                    <TableCell className="text-right">{formatCurrency(item.subtotal)}</TableCell>
                                  </TableRow>
                                );
                              })}
                              <TableRow>
                                <TableCell colSpan={4} className="text-right font-bold">
                                  Total
                                </TableCell>
                                <TableCell className="text-right font-bold">
                                  {formatCurrency(sale.totalAmount)}
                                </TableCell>
                              </TableRow>
                            </TableBody>
                          </Table>
                          <DialogFooter>
                            <p className="text-sm text-muted-foreground">
                              {sale.notes && `Notas: ${sale.notes}`}
                            </p>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                    <TableCell>{formatCurrency(sale.totalAmount)}</TableCell>
                    <TableCell>
                      <Badge variant={getSaleBadgeVariant(sale.status)}>
                        {getSaleStatusName(sale.status)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-1">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm">
                              Estado
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Actualizar Estado</DialogTitle>
                              <DialogDescription>
                                Cambiar estado de la venta {sale.saleNumber}
                              </DialogDescription>
                            </DialogHeader>
                            <div className="grid grid-cols-2 gap-4 py-4">
                              <Button
                                onClick={() => updateSaleStatus(sale.id, 'Pending')}
                                variant={sale.status === 'Pending' ? 'default' : 'outline'}
                                disabled={sale.status === 'Pending'}
                              >
                                Pendiente
                              </Button>
                              <Button
                                onClick={() => updateSaleStatus(sale.id, 'Delivered')}
                                variant={sale.status === 'Delivered' ? 'default' : 'outline'}
                                disabled={sale.status === 'Delivered'}
                              >
                                Entregado
                              </Button>
                              <Button
                                onClick={() => updateSaleStatus(sale.id, 'Paid')}
                                variant={sale.status === 'Paid' ? 'default' : 'outline'}
                                disabled={sale.status === 'Paid'}
                              >
                                Pagado
                              </Button>
                              <Button
                                onClick={() => updateSaleStatus(sale.id, 'Cancelled')}
                                variant={sale.status === 'Cancelled' ? 'destructive' : 'outline'}
                                disabled={sale.status === 'Cancelled'}
                              >
                                Cancelado
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                        
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteSale(sale.id)}
                        >
                          Eliminar
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default VentasPage;