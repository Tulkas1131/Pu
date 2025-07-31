// Define types for brewery management system

export type BeerVariety = {
  id: string;
  name: string;
  description: string;
  style: string;
  abv: number; // Alcohol by volume percentage
  ibu: number; // International Bitterness Units
  color: string; // SRM color value or description
  createdAt: Date;
  recipe?: BeerRecipe;
};

export type BeerRecipe = {
  ingredients: BeerIngredient[];
  batchSize: number; // Base batch size in liters
};

export type PackagingFormat = {
  id: string;
  name: string;
  type: 'Can' | 'Keg' | 'PET' | 'Other';
  volume: number; // Volume in liters
  isReturnable: boolean;
  inStockQuantity: number;
  emptyQuantity?: number; // For returnable containers
};

export type ProductionStatus = 
  | 'Planning' 
  | 'Brewing' 
  | 'Fermenting' 
  | 'Conditioning' 
  | 'Packaging' 
  | 'Finished' 
  | 'QualityControl' 
  | 'ReadyForSale';

export type ProductionBatch = {
  id: string;
  batchNumber: string;
  beerVarietyId: string;
  volumeProduced: number; // In liters
  brewDate: Date;
  status: ProductionStatus;
  notes?: string;
  packagingDetails?: PackagingDetail[];
};

export type PackagingDetail = {
  id: string;
  batchId: string;
  formatId: string;
  quantity: number;
  packagingDate: Date;
  expiryDate?: Date;
};

export type InventoryItem = {
  id: string;
  name: string;
  category: 'Granos' | 'Lúpulos' | 'Levaduras' | 'Aditivos' | 'Envases' | 'Otros';
  unit: string; // e.g., kg, g, unidades
  inStockQuantity: number;
  minimumStockLevel?: number;
  supplier?: string;
};

export type BeerIngredient = {
  inventoryItemId: string;
  quantity: number; // Amount required for the base batch size
};

export type User = {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Brewer' | 'Packager' | 'Manager';
};

// New types for customer management
export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  address?: string;
  type: 'Bar' | 'Restaurant' | 'Store' | 'Individual' | 'Distributor' | 'Other';
  notes?: string;
  createdAt: Date;
};

export type SaleStatus = 'Pending' | 'Delivered' | 'Paid' | 'Cancelled';

export type SaleItem = {
  id: string;
  saleId: string;
  productId: string; // Can be beer variety id or inventory item id
  productType: 'Beer' | 'InventoryItem';
  formatId?: string; // For beer sales (packaging format)
  quantity: number;
  unitPrice: number;
  subtotal: number;
};

export type Sale = {
  id: string;
  saleNumber: string;
  customerId: string;
  date: Date;
  status: SaleStatus;
  items: SaleItem[];
  totalAmount: number;
  notes?: string;
  paymentDate?: Date;
  deliveryDate?: Date;
};