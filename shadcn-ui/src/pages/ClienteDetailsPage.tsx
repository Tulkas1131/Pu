import React from "react";
import { useParams, useNavigate } from "react-router-dom";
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
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useData } from "@/lib/data-context";
import { findBeerVarietyById, findPackagingFormatById, findCustomerById, getSaleStatusName, getCustomerTypeName } from "@/lib/mock-data";

const ClienteDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { customers, sales, beerVarieties, packagingFormats, updateSaleStatus } = useData();

  const customer = customers.find((c) => c.id === id);
  const customerSales = sales.filter((s) => s.customerId === id);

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

  if (!customer) {
    return (
      <div className="p-6 flex flex-col items-center justify-center h-full">
        <h1 className="text-2xl font-bold mb-4">Cliente no encontrado</h1>
        <Button onClick={() => navigate("/clientes")}>Volver a Clientes</Button>
      </div>
    );
  }

  const totalSales = customerSales.reduce((sum, sale) => {
    if (sale.status !== 'Cancelled') {
      return sum + sale.totalAmount;
    }
    return sum;
  }, 0);

  const activeOrders = customerSales.filter(sale => sale.status === 'Pending' || sale.status === 'Delivered').length;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">{customer.name}</h1>
          <p className="text-gray-500">
            {getCustomerTypeName(customer.type)} · {customer.email} · {customer.phone}
          </p>
        </div>
        <Button onClick={() => navigate("/clientes")}>
          Volver a Clientes
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardHeader>
            <CardTitle>Información General</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div>
                <p className="text-sm text-muted-foreground">Dirección</p>
                <p>{customer.address || "No especificada"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Tipo de Cliente</p>
                <p>{getCustomerTypeName(customer.type)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Cliente desde</p>
                <p>{format(new Date(customer.createdAt), "d 'de' MMMM 'de' yyyy", { locale: es })}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Resumen de Ventas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div>
                <p className="text-sm text-muted-foreground">Total de ventas</p>
                <p className="text-2xl font-bold">{customerSales.length}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Monto total</p>
                <p className="text-2xl font-bold">{formatCurrency(totalSales)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pedidos activos</p>
                <p>{activeOrders}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notas</CardTitle>
          </CardHeader>
          <CardContent>
            <p>{customer.notes || "Sin notas adicionales"}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Historial de Ventas</CardTitle>
          <CardDescription>
            Mostrando {customerSales.length} ventas realizadas a este cliente
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Número</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Productos</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customerSales.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-4">
                    No hay ventas registradas para este cliente
                  </TableCell>
                </TableRow>
              ) : (
                customerSales.map((sale) => (
                  <TableRow key={sale.id}>
                    <TableCell>{sale.saleNumber}</TableCell>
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
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            Cambiar Estado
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
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default ClienteDetailsPage;