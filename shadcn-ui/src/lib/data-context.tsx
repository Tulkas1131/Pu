import React, { createContext, useContext, useState, ReactNode } from 'react';
import { 
  BeerVariety, 
  PackagingFormat, 
  ProductionBatch, 
  InventoryItem,
  PackagingDetail 
} from './types';
import { 
  beerVarietiesMock, 
  packagingFormatsMock, 
  productionBatchesMock, 
  inventoryItemsMock 
} from './mock-data';

interface DataContextType {
  // Data states
  beerVarieties: BeerVariety[];
  packagingFormats: PackagingFormat[];
  productionBatches: ProductionBatch[];
  inventoryItems: InventoryItem[];
  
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
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  // Initialize state with mock data
  const [beerVarieties, setBeerVarieties] = useState<BeerVariety[]>(beerVarietiesMock);
  const [packagingFormats, setPackagingFormats] = useState<PackagingFormat[]>(packagingFormatsMock);
  const [productionBatches, setProductionBatches] = useState<ProductionBatch[]>(productionBatchesMock);
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>(inventoryItemsMock);
  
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
    setProductionBatches([...productionBatches, newBatch]);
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
    setProductionBatches(
      productionBatches.map(batch => {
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
      })
    );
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
  
  const value = {
    // Data states
    beerVarieties,
    packagingFormats,
    productionBatches,
    inventoryItems,
    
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