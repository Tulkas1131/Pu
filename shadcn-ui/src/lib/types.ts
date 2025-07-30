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
  category: 'Grain' | 'Hop' | 'Yeast' | 'Adjunct' | 'Packaging' | 'Other';
  unit: string; // e.g., kg, g, units
  inStockQuantity: number;
  minimumStockLevel?: number;
  supplier?: string;
};

export type User = {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Brewer' | 'Packager' | 'Manager';
};