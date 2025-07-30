import { 
  BeerVariety, 
  PackagingFormat, 
  ProductionBatch, 
  InventoryItem,
  ProductionStatus
} from './types';

// Mock data for beer varieties
export const beerVarietiesMock: BeerVariety[] = [
  {
    id: '1',
    name: 'Lager',
    description: 'Cerveza de fermentación baja, limpia y refrescante con notas sutiles de malta y bajo amargor',
    style: 'Lager',
    abv: 4.8,
    ibu: 18,
    color: 'Dorado pálido',
    createdAt: new Date('2023-01-15')
  },
  {
    id: '2',
    name: 'Calafate',
    description: 'Cerveza especial elaborada con frutos de calafate patagónico, con notas frutales y un sutil sabor a bayas silvestres',
    style: 'Fruit Beer',
    abv: 5.2,
    ibu: 22,
    color: 'Rojizo-violeta',
    createdAt: new Date('2023-02-10')
  },
  {
    id: '3',
    name: 'Amber Ale',
    description: 'Cerveza de color ámbar con equilibrio perfecto entre malta caramelo y lúpulos aromáticos',
    style: 'Amber Ale',
    abv: 5.5,
    ibu: 30,
    color: 'Ámbar',
    createdAt: new Date('2023-03-22')
  },
  {
    id: '4',
    name: 'Stout',
    description: 'Cerveza oscura con intensos sabores a café, chocolate y malta tostada',
    style: 'Stout',
    abv: 6.0,
    ibu: 35,
    color: 'Negro',
    createdAt: new Date('2023-04-05')
  },
  {
    id: '5',
    name: 'Hazy IPA',
    description: 'IPA de aspecto turbio con intensos aromas tropicales y cítricos, baja amargor y mucho sabor a lúpulo',
    style: 'New England IPA',
    abv: 6.5,
    ibu: 45,
    color: 'Dorado turbio',
    createdAt: new Date('2023-05-18')
  },
  {
    id: '6',
    name: 'Toffee',
    description: 'Cerveza dulce y maltosa con prominentes notas de caramelo y toffee, ideal para acompañar postres',
    style: 'Specialty Beer',
    abv: 5.8,
    ibu: 25,
    color: 'Marrón caramelo',
    createdAt: new Date('2023-06-22')
  },
];

// Mock data for packaging formats
export const packagingFormatsMock: PackagingFormat[] = [
  {
    id: '1',
    name: 'Lata 473cc',
    type: 'Can',
    volume: 0.473,
    isReturnable: false,
    inStockQuantity: 1200
  },
  {
    id: '2',
    name: 'Barril 30L',
    type: 'Keg',
    volume: 30,
    isReturnable: true,
    inStockQuantity: 45,
    emptyQuantity: 15
  },
  {
    id: '3',
    name: 'Barril 50L',
    type: 'Keg',
    volume: 50,
    isReturnable: true,
    inStockQuantity: 30,
    emptyQuantity: 10
  },
  {
    id: '4',
    name: 'PET 30L',
    type: 'PET',
    volume: 30,
    isReturnable: true,
    inStockQuantity: 25,
    emptyQuantity: 8
  },
  {
    id: '5',
    name: 'PET 50L',
    type: 'PET',
    volume: 50,
    isReturnable: true,
    inStockQuantity: 20,
    emptyQuantity: 7
  },
];

// Mock data for production batches
export const productionBatchesMock: ProductionBatch[] = [
  {
    id: '1',
    batchNumber: 'B001-2024',
    beerVarietyId: '1', // Lager
    volumeProduced: 500,
    brewDate: new Date('2024-03-01'),
    status: 'Finished',
    packagingDetails: [
      {
        id: '1',
        batchId: '1',
        formatId: '1', // Lata 473cc
        quantity: 800,
        packagingDate: new Date('2024-03-20'),
        expiryDate: new Date('2024-09-20')
      },
      {
        id: '2',
        batchId: '1',
        formatId: '2', // Barril 30L
        quantity: 5,
        packagingDate: new Date('2024-03-20')
      }
    ]
  },
  {
    id: '2',
    batchNumber: 'B002-2024',
    beerVarietyId: '5', // Hazy IPA
    volumeProduced: 300,
    brewDate: new Date('2024-04-05'),
    status: 'Fermenting',
    notes: 'Dry hopping programado para el 15/04, doble adición de lúpulo Galaxy y Citra'
  },
  {
    id: '3',
    batchNumber: 'B003-2024',
    beerVarietyId: '3', // Amber Ale
    volumeProduced: 400,
    brewDate: new Date('2024-04-20'),
    status: 'Conditioning',
    notes: 'Temperatura de maduración a 18°C para desarrollar mejor el perfil maltoso'
  },
  {
    id: '4',
    batchNumber: 'B004-2024',
    beerVarietyId: '4', // Stout
    volumeProduced: 350,
    brewDate: new Date('2024-05-01'),
    status: 'Brewing',
    notes: 'Adición de café de especialidad y cacao orgánico en el hervor'
  },
  {
    id: '5',
    batchNumber: 'B005-2024',
    beerVarietyId: '2', // Calafate
    volumeProduced: 250,
    brewDate: new Date('2024-05-15'),
    status: 'Planning',
    notes: 'Temporada de calafate fresco, programar recolección para el 10/05'
  },
  {
    id: '6',
    batchNumber: 'B006-2024',
    beerVarietyId: '6', // Toffee
    volumeProduced: 200,
    brewDate: new Date('2024-06-01'),
    status: 'Planning',
    notes: 'Edición especial para invierno, probar nueva malta caramelo importada'
  }
];

// Mock data for inventory
export const inventoryItemsMock: InventoryItem[] = [
  {
    id: '1',
    name: 'Malta Pilsen',
    category: 'Grain',
    unit: 'kg',
    inStockQuantity: 500,
    minimumStockLevel: 100,
    supplier: 'Maltería del Sur'
  },
  {
    id: '2',
    name: 'Malta Caramelo',
    category: 'Grain',
    unit: 'kg',
    inStockQuantity: 50,
    minimumStockLevel: 20,
    supplier: 'Maltería del Sur'
  },
  {
    id: '3',
    name: 'Lúpulo Cascade',
    category: 'Hop',
    unit: 'g',
    inStockQuantity: 2000,
    minimumStockLevel: 500,
    supplier: 'HopsDirect'
  },
  {
    id: '4',
    name: 'Levadura US-05',
    category: 'Yeast',
    unit: 'unidades',
    inStockQuantity: 30,
    minimumStockLevel: 10,
    supplier: 'Fermentis'
  },
  {
    id: '5',
    name: 'Latas 473cc',
    category: 'Packaging',
    unit: 'unidades',
    inStockQuantity: 2000,
    minimumStockLevel: 500,
    supplier: 'PackCo'
  },
  {
    id: '6',
    name: 'Tapas corona',
    category: 'Packaging',
    unit: 'unidades',
    inStockQuantity: 5000,
    minimumStockLevel: 1000,
    supplier: 'PackCo'
  }
];

// Helper function to find beer variety by ID
export const findBeerVarietyById = (id: string): BeerVariety | undefined => {
  return beerVarietiesMock.find(beer => beer.id === id);
};

// Helper function to find packaging format by ID
export const findPackagingFormatById = (id: string): PackagingFormat | undefined => {
  return packagingFormatsMock.find(format => format.id === id);
};

// Helper function to get production status display name
export const getProductionStatusName = (status: ProductionStatus): string => {
  const statusMap: Record<ProductionStatus, string> = {
    'Planning': 'Planificación',
    'Brewing': 'Cocción',
    'Fermenting': 'Fermentación',
    'Conditioning': 'Maduración',
    'Packaging': 'Envasado',
    'Finished': 'Finalizado',
    'QualityControl': 'Control de Calidad',
    'ReadyForSale': 'Listo para Venta'
  };
  
  return statusMap[status] || status;
};