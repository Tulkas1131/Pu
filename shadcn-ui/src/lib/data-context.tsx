import React, { createContext, useContext, useState, ReactNode } from 'react';
import { 
  BeerVariety, 
  PackagingFormat, 
  ProductionBatch, 
  InventoryItem,
  PackagingDetail,
  Customer,
  Sale,
  SaleItem
} from './types';
import { 
  beerVarietiesMock, 
  packagingFormatsMock, 
  productionBatchesMock, 
  inventoryItemsMock,
  customersMock,
  salesMock
} from './mock-data';

interface DataContextType {
  // Data states
  beerVarieties: BeerVariety[];
  packagingFormats: PackagingFormat[];
  productionBatches: ProductionBatch[];
  inventoryItems: InventoryItem[];
  customers: Customer[];
  sales: Sale[];
  
  // Beer variety operations
  addBeerVariety: (beer: Omit<BeerVariety, 'id' | 'createdAt'>) => void;
  updateBeerVariety: (id: string, beer: Partial<BeerVariety>) => void;
  deleteBeerVariety: (id: string) => void;
  
  // Packaging format operations
  addPackagingFormat: (format: Omit<PackagingFormat, 'id'>) => void;
  updatePackagingFormat: (id: string, format: Partial<PackagingFormat>) => void;
  deletePackagingFormat: (id: string) => void;
  
  // Production batch operations
  addProductionBatch: (batch: Omit<ProductionBatch, 'id'>) => void;
  updateProductionBatch: (id: string, batch: Partial<ProductionBatch>) => void;
  deleteProductionBatch: (id: string) => void;
  addPackagingDetail: (batchId: string, detail: Omit<PackagingDetail, 'id'>) => void;
  
  // Inventory operations
  addInventoryItem: (item: Omit<InventoryItem, 'id'>) => void;
  updateInventoryItem: (id: string, item: Partial<InventoryItem>) => void;
  deleteInventoryItem: (id: string) => void;
  adjustInventoryQuantity: (id: string, quantity: number) => void;
  
  // Customer operations
  addCustomer: (customer: Omit<Customer, 'id' | 'createdAt'>) => void;
  updateCustomer: (id: string, customer: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  
  // Sales operations
  addSale: (sale: Omit<Sale, 'id'>) => void;
  updateSale: (id: string, sale: Partial<Sale>) => void;
  deleteSale: (id: string) => void;
  addSaleItem: (saleId: string, item: Omit<SaleItem, 'id'>) => void;
  updateSaleStatus: (id: string, status: Sale['status']) => void;
  getSalesByCustomerId: (customerId: string) => Sale[];
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  // Initialize state with mock data
  const [beerVarieties, setBeerVarieties] = useState<BeerVariety[]>(beerVarietiesMock);
  const [packagingFormats, setPackagingFormats] = useState<PackagingFormat[]>(packagingFormatsMock);
  const [productionBatches, setProductionBatches] = useState<ProductionBatch[]>(productionBatchesMock);
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>(inventoryItemsMock);
  const [customers, setCustomers] = useState<Customer[]>(customersMock);
  const [sales, setSales] = useState<Sale[]>(salesMock);
  
  // Beer variety operations
  const addBeerVariety = (beer: Omit<BeerVariety, 'id' | 'createdAt'>) => {
    const newBeer: BeerVariety = {
      ...beer,
      id: Date.now().toString(),
      createdAt: new Date()
    };
    setBeerVarieties([...beerVarieties, newBeer]);
  };
  
  const updateBeerVariety = (id: string, beer: Partial<BeerVariety>) => {
    setBeerVarieties(
      beerVarieties.map(b => 
        b.id === id ? { ...b, ...beer } : b
      )
    );
  };
  
  const deleteBeerVariety = (id: string) => {
    setBeerVarieties(beerVarieties.filter(b => b.id !== id));
  };
  
  // Packaging format operations
  const addPackagingFormat = (format: Omit<PackagingFormat, 'id'>) => {
    const newFormat: PackagingFormat = {
      ...format,
      id: Date.now().toString()
    };
    setPackagingFormats([...packagingFormats, newFormat]);
  };
  
  const updatePackagingFormat = (id: string, format: Partial<PackagingFormat>) => {
    setPackagingFormats(
      packagingFormats.map(f => 
        f.id === id ? { ...f, ...format } : f
      )
    );
  };
  
  const deletePackagingFormat = (id: string) => {
    setPackagingFormats(packagingFormats.filter(f => f.id !== id));
  };
  
  // Production batch operations
  const addProductionBatch = (batch: Omit<ProductionBatch, 'id'>) => {
    const newBatch: ProductionBatch = {
      ...batch,
      id: Date.now().toString()
    };
    
    // Find the beer variety to get the recipe
    const beerVariety = beerVarieties.find(beer => beer.id === batch.beerVarietyId);
    
    // Check if there's a recipe and deduct ingredients from inventory
    if (beerVariety?.recipe) {
      const { recipe } = beerVariety;
      const batchRatio = batch.volumeProduced / recipe.batchSize;
      
      // Calculate required ingredients for this batch size
      const requiredIngredients = recipe.ingredients.map(ingredient => ({
        ...ingredient,
        requiredQuantity: Math.ceil(ingredient.quantity * batchRatio)
      }));
      
      // Check if all ingredients are available in sufficient quantity
      const allIngredientsAvailable = requiredIngredients.every(ingredient => {
        const inventoryItem = inventoryItems.find(item => item.id === ingredient.inventoryItemId);
        return inventoryItem && inventoryItem.inStockQuantity >= ingredient.requiredQuantity;
      });
      
      if (allIngredientsAvailable) {
        // Deduct ingredients from inventory
        setInventoryItems(prevItems => 
          prevItems.map(item => {
            const requiredIngredient = requiredIngredients.find(
              ingredient => ingredient.inventoryItemId === item.id
            );
            
            if (requiredIngredient) {
              return {
                ...item,
                inStockQuantity: item.inStockQuantity - requiredIngredient.requiredQuantity
              };
            }
            return item;
          })
        );
        
        setProductionBatches([...productionBatches, newBatch]);
        return { success: true, batch: newBatch };
      } else {
        // Not enough ingredients
        return { 
          success: false, 
          message: "No hay suficientes insumos para crear este lote" 
        };
      }
    } else {
      // No recipe found, just add the batch without deducting ingredients
      setProductionBatches([...productionBatches, newBatch]);
      return { 
        success: true, 
        message: "Batch creado sin deducción de insumos (receta no encontrada)",
        batch: newBatch 
      };
    }
  };
  
  const updateProductionBatch = (id: string, batch: Partial<ProductionBatch>) => {
    setProductionBatches(
      productionBatches.map(b => 
        b.id === id ? { ...b, ...batch } : b
      )
    );
  };
  
  const deleteProductionBatch = (id: string) => {
    setProductionBatches(productionBatches.filter(b => b.id !== id));
  };
  
  const addPackagingDetail = (batchId: string, detail: Omit<PackagingDetail, 'id'>) => {
    // Find the packaging format
    const format = packagingFormats.find(f => f.id === detail.formatId);
    
    if (!format) {
      console.error('Formato de envasado no encontrado');
      return;
    }
    
    // Check if it's a disposable format (not returnable)
    if (!format.isReturnable) {
      // Create a mapping of format types to inventory item names
      const formatToInventoryMap: Record<string, string> = {
        'Lata 473cc': 'Latas 473cc',
        // Add more mappings as needed
      };

      // Find the corresponding inventory item (packaging)
      const inventoryItemName = formatToInventoryMap[format.name] || format.name;
      const packagingItem = inventoryItems.find(item => 
        item.category === 'Envases' && 
        (
          item.name === inventoryItemName ||
          item.name.toLowerCase().includes(format.name.toLowerCase()) ||
          format.name.toLowerCase().includes(item.name.toLowerCase())
        )
      );
      
      if (packagingItem) {
        // Check if there's enough stock
        if (packagingItem.inStockQuantity < detail.quantity) {
          console.error(`No hay suficiente stock de ${packagingItem.name}. Stock actual: ${packagingItem.inStockQuantity}, Cantidad requerida: ${detail.quantity}`);
          return { success: false, message: `No hay suficiente stock de ${packagingItem.name}. Stock actual: ${packagingItem.inStockQuantity}` };
        }
        
        // Deduct from inventory
        setInventoryItems(prevItems => 
          prevItems.map(item => 
            item.id === packagingItem.id 
              ? { ...item, inStockQuantity: item.inStockQuantity - detail.quantity }
              : item
          )
        );
      } else {
        console.error(`No se encontró el ítem de inventario para el formato: ${format.name}`);
        return { success: false, message: `No se encontró el ítem de inventario para: ${format.name}` };
      }
    }

    // Update the batch with the new packaging detail
    const updatedBatches = productionBatches.map(batch => {
      if (batch.id === batchId) {
        const newDetail: PackagingDetail = {
          ...detail,
          id: Date.now().toString(),
          batchId
        };
        
        return {
          ...batch,
          packagingDetails: [...(batch.packagingDetails || []), newDetail]
        };
      }
      return batch;
    });

    // Update the packaging format stock (for returnable items)
    setPackagingFormats(prevFormats => 
      prevFormats.map(format => {
        if (format.id === detail.formatId) {
          return {
            ...format,
            inStockQuantity: (format.inStockQuantity || 0) + detail.quantity
          };
        }
        return format;
      })
    );

    // Update the batches with the changes
    setProductionBatches(updatedBatches);
    return { success: true };
  };
  
  // Inventory operations
  const addInventoryItem = (item: Omit<InventoryItem, 'id'>) => {
    const newItem: InventoryItem = {
      ...item,
      id: Date.now().toString()
    };
    setInventoryItems([...inventoryItems, newItem]);
  };
  
  const updateInventoryItem = (id: string, item: Partial<InventoryItem>) => {
    setInventoryItems(
      inventoryItems.map(i => 
        i.id === id ? { ...i, ...item } : i
      )
    );
  };
  
  const deleteInventoryItem = (id: string) => {
    setInventoryItems(inventoryItems.filter(i => i.id !== id));
  };
  
  const adjustInventoryQuantity = (id: string, quantity: number) => {
    setInventoryItems(
      inventoryItems.map(item => {
        if (item.id === id) {
          return {
            ...item,
            inStockQuantity: item.inStockQuantity + quantity
          };
        }
        return item;
      })
    );
  };

  // Customer operations
  const addCustomer = (customer: Omit<Customer, 'id' | 'createdAt'>) => {
    const newCustomer: Customer = {
      ...customer,
      id: Date.now().toString(),
      createdAt: new Date()
    };
    setCustomers([...customers, newCustomer]);
  };
  
  const updateCustomer = (id: string, customer: Partial<Customer>) => {
    setCustomers(
      customers.map(c => 
        c.id === id ? { ...c, ...customer } : c
      )
    );
  };
  
  const deleteCustomer = (id: string) => {
    setCustomers(customers.filter(c => c.id !== id));
  };
  
  // Sales operations
  const addSale = (sale: Omit<Sale, 'id'>) => {
    const newSale: Sale = {
      ...sale,
      id: Date.now().toString()
    };
    setSales([...sales, newSale]);
  };
  
  const updateSale = (id: string, sale: Partial<Sale>) => {
    setSales(
      sales.map(s => 
        s.id === id ? { ...s, ...sale } : s
      )
    );
  };
  
  const deleteSale = (id: string) => {
    setSales(sales.filter(s => s.id !== id));
  };
  
  const addSaleItem = (saleId: string, item: Omit<SaleItem, 'id'>) => {
    setSales(
      sales.map(sale => {
        if (sale.id === saleId) {
          const newItem: SaleItem = {
            ...item,
            id: Date.now().toString(),
            saleId
          };
          
          const updatedItems = [...sale.items, newItem];
          const totalAmount = updatedItems.reduce((sum, item) => sum + item.subtotal, 0);
          
          return {
            ...sale,
            items: updatedItems,
            totalAmount
          };
        }
        return sale;
      })
    );
  };
  
  const updateSaleStatus = (id: string, status: Sale['status']) => {
    setSales(
      sales.map(sale => {
        if (sale.id === id) {
          const updates: Partial<Sale> = { status };
          
          if (status === 'Paid') {
            updates.paymentDate = new Date();
          } else if (status === 'Delivered') {
            updates.deliveryDate = new Date();
          }
          
          return { ...sale, ...updates };
        }
        return sale;
      })
    );
  };
  
  const getSalesByCustomerId = (customerId: string): Sale[] => {
    return sales.filter(sale => sale.customerId === customerId);
  };
  
  const value = {
    // Data states
    beerVarieties,
    packagingFormats,
    productionBatches,
    inventoryItems,
    customers,
    sales,
    
    // Beer variety operations
    addBeerVariety,
    updateBeerVariety,
    deleteBeerVariety,
    
    // Packaging format operations
    addPackagingFormat,
    updatePackagingFormat,
    deletePackagingFormat,
    
    // Production batch operations
    addProductionBatch,
    updateProductionBatch,
    deleteProductionBatch,
    addPackagingDetail,
    
    // Inventory operations
    addInventoryItem,
    updateInventoryItem,
    deleteInventoryItem,
    adjustInventoryQuantity,
    
    // Customer operations
    addCustomer,
    updateCustomer,
    deleteCustomer,
    
    // Sales operations
    addSale,
    updateSale,
    deleteSale,
    addSaleItem,
    updateSaleStatus,
    getSalesByCustomerId,
  };
  
  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}

export const useData = (): DataContextType => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};