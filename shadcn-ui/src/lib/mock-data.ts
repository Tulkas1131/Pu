import { 
  BeerVariety, 
  PackagingFormat, 
  ProductionBatch, 
  InventoryItem,
  ProductionStatus,
  Customer,
  Sale,
  SaleItem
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
    createdAt: new Date('2023-01-15'),
    recipe: {
      ingredients: [
        { inventoryItemId: '1', quantity: 100 }, // Malta Pilsen
        { inventoryItemId: '3', quantity: 300 }, // Lúpulo Cascade
        { inventoryItemId: '4', quantity: 2 }    // Levadura US-05
      ],
      batchSize: 500 // 500 liters base batch size
    }
  },
  {
    id: '2',
    name: 'Calafate',
    description: 'Cerveza especial elaborada con frutos de calafate patagónico, con notas frutales y un sutil sabor a bayas silvestres',
    style: 'Fruit Beer',
    abv: 5.2,
    ibu: 22,
    color: 'Rojizo-violeta',
    createdAt: new Date('2023-02-10'),
    recipe: {
      ingredients: [
        { inventoryItemId: '1', quantity: 80 },  // Malta Pilsen
        { inventoryItemId: '3', quantity: 250 }, // Lúpulo Cascade
        { inventoryItemId: '4', quantity: 2 }    // Levadura US-05
      ],
      batchSize: 400 // 400 liters base batch size
    }
  },
  {
    id: '3',
    name: 'Amber Ale',
    description: 'Cerveza de color ámbar con equilibrio perfecto entre malta caramelo y lúpulos aromáticos',
    style: 'Amber Ale',
    abv: 5.5,
    ibu: 30,
    color: 'Ámbar',
    createdAt: new Date('2023-03-22'),
    recipe: {
      ingredients: [
        { inventoryItemId: '1', quantity: 70 },  // Malta Pilsen
        { inventoryItemId: '2', quantity: 30 },  // Malta Caramelo
        { inventoryItemId: '3', quantity: 400 }, // Lúpulo Cascade
        { inventoryItemId: '4', quantity: 2 }    // Levadura US-05
      ],
      batchSize: 450 // 450 liters base batch size
    }
  },
  {
    id: '4',
    name: 'Stout',
    description: 'Cerveza oscura con intensos sabores a café, chocolate y malta tostada',
    style: 'Stout',
    abv: 6.0,
    ibu: 35,
    color: 'Negro',
    createdAt: new Date('2023-04-05'),
    recipe: {
      ingredients: [
        { inventoryItemId: '1', quantity: 60 },  // Malta Pilsen
        { inventoryItemId: '2', quantity: 50 },  // Malta Caramelo
        { inventoryItemId: '3', quantity: 350 }, // Lúpulo Cascade
        { inventoryItemId: '4', quantity: 2 }    // Levadura US-05
      ],
      batchSize: 400 // 400 liters base batch size
    }
  },
  {
    id: '5',
    name: 'Hazy IPA',
    description: 'IPA de aspecto turbio con intensos aromas tropicales y cítricos, baja amargor y mucho sabor a lúpulo',
    style: 'New England IPA',
    abv: 6.5,
    ibu: 45,
    color: 'Dorado turbio',
    createdAt: new Date('2023-05-18'),
    recipe: {
      ingredients: [
        { inventoryItemId: '1', quantity: 90 },  // Malta Pilsen
        { inventoryItemId: '3', quantity: 800 }, // Lúpulo Cascade
        { inventoryItemId: '4', quantity: 3 }    // Levadura US-05
      ],
      batchSize: 450 // 450 liters base batch size
    }
  },
  {
    id: '6',
    name: 'Toffee',
    description: 'Cerveza dulce y maltosa con prominentes notas de caramelo y toffee, ideal para acompañar postres',
    style: 'Specialty Beer',
    abv: 5.8,
    ibu: 25,
    color: 'Marrón caramelo',
    createdAt: new Date('2023-06-22'),
    recipe: {
      ingredients: [
        { inventoryItemId: '1', quantity: 50 },  // Malta Pilsen
        { inventoryItemId: '2', quantity: 60 },  // Malta Caramelo
        { inventoryItemId: '3', quantity: 200 }, // Lúpulo Cascade
        { inventoryItemId: '4', quantity: 2 }    // Levadura US-05
      ],
      batchSize: 400 // 400 liters base batch size
    }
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
    category: 'Granos',
    unit: 'kg',
    inStockQuantity: 500,
    minimumStockLevel: 100,
    supplier: 'Maltería del Sur'
  },
  {
    id: '2',
    name: 'Malta Caramelo',
    category: 'Granos',
    unit: 'kg',
    inStockQuantity: 50,
    minimumStockLevel: 20,
    supplier: 'Maltería del Sur'
  },
  {
    id: '3',
    name: 'Lúpulo Cascade',
    category: 'Lúpulos',
    unit: 'g',
    inStockQuantity: 2000,
    minimumStockLevel: 500,
    supplier: 'HopsDirect'
  },
  {
    id: '4',
    name: 'Levadura US-05',
    category: 'Levaduras',
    unit: 'unidades',
    inStockQuantity: 30,
    minimumStockLevel: 10,
    supplier: 'Fermentis'
  },
  {
    id: '5',
    name: 'Latas 473cc',
    category: 'Envases',
    unit: 'unidades',
    inStockQuantity: 2000,
    minimumStockLevel: 500,
    supplier: 'PackCo'
  },
  {
    id: '6',
    name: 'Tapas corona',
    category: 'Envases',
    unit: 'unidades',
    inStockQuantity: 5000,
    minimumStockLevel: 1000,
    supplier: 'PackCo'
  }
];

// Mock data for customers
export const customersMock: Customer[] = [
  {
    id: '1',
    name: 'Bar El Encuentro',
    email: 'contacto@elencuentro.com',
    phone: '+54 9 11 5555-1234',
    address: 'Av. Corrientes 1234, Buenos Aires',
    type: 'Bar',
    notes: 'Cliente frecuente, compra principalmente barriles de 50L',
    createdAt: new Date('2023-01-10')
  },
  {
    id: '2',
    name: 'Restaurante Fuego Patagónico',
    email: 'compras@fuegopatagonico.com',
    phone: '+54 9 29 4444-5678',
    address: 'San Martín 567, Bariloche',
    type: 'Restaurant',
    notes: 'Restaurante de alta gama, prefiere cervezas especiales',
    createdAt: new Date('2023-02-15')
  },
  {
    id: '3',
    name: 'Distribuidora Austral',
    email: 'pedidos@distribuidoraaustral.com',
    phone: '+54 9 11 6666-7890',
    address: 'Ruta 40 Km 1925, El Calafate',
    type: 'Distributor',
    notes: 'Distribuidor para toda la zona sur de la Patagonia',
    createdAt: new Date('2023-03-05')
  },
  {
    id: '4',
    name: 'Botillería Don Julio',
    email: 'ventas@donjulio.cl',
    phone: '+56 9 8765-4321',
    address: 'O\'Higgins 890, Punta Arenas, Chile',
    type: 'Store',
    notes: 'Cliente internacional, requiere documentación especial para exportación',
    createdAt: new Date('2023-04-20')
  },
  {
    id: '5',
    name: 'Food Truck La Ruta',
    email: 'pedidos@laruta.com.ar',
    phone: '+54 9 29 7777-8523',
    type: 'Other',
    notes: 'Food truck que participa en eventos, compra principalmente en temporada alta',
    createdAt: new Date('2023-05-12')
  }
];

// Mock data for sales
export const salesMock: Sale[] = [
  {
    id: '1',
    saleNumber: 'V001-2024',
    customerId: '1', // Bar El Encuentro
    date: new Date('2024-03-25'),
    status: 'Paid',
    items: [
      {
        id: '1',
        saleId: '1',
        productId: '1', // Lager
        productType: 'Beer',
        formatId: '3', // Barril 50L
        quantity: 2,
        unitPrice: 25000,
        subtotal: 50000
      },
      {
        id: '2',
        saleId: '1',
        productId: '5', // Hazy IPA
        productType: 'Beer',
        formatId: '3', // Barril 50L
        quantity: 1,
        unitPrice: 30000,
        subtotal: 30000
      }
    ],
    totalAmount: 80000,
    paymentDate: new Date('2024-03-26'),
    deliveryDate: new Date('2024-03-27')
  },
  {
    id: '2',
    saleNumber: 'V002-2024',
    customerId: '2', // Restaurante Fuego Patagónico
    date: new Date('2024-04-10'),
    status: 'Delivered',
    items: [
      {
        id: '3',
        saleId: '2',
        productId: '2', // Calafate
        productType: 'Beer',
        formatId: '1', // Lata 473cc
        quantity: 50,
        unitPrice: 500,
        subtotal: 25000
      },
      {
        id: '4',
        saleId: '2',
        productId: '4', // Stout
        productType: 'Beer',
        formatId: '1', // Lata 473cc
        quantity: 40,
        unitPrice: 550,
        subtotal: 22000
      }
    ],
    totalAmount: 47000,
    deliveryDate: new Date('2024-04-12')
  },
  {
    id: '3',
    saleNumber: 'V003-2024',
    customerId: '3', // Distribuidora Austral
    date: new Date('2024-04-15'),
    status: 'Pending',
    items: [
      {
        id: '5',
        saleId: '3',
        productId: '1', // Lager
        productType: 'Beer',
        formatId: '1', // Lata 473cc
        quantity: 300,
        unitPrice: 450,
        subtotal: 135000
      },
      {
        id: '6',
        saleId: '3',
        productId: '3', // Amber Ale
        productType: 'Beer',
        formatId: '1', // Lata 473cc
        quantity: 200,
        unitPrice: 500,
        subtotal: 100000
      },
      {
        id: '7',
        saleId: '3',
        productId: '5', // Hazy IPA
        productType: 'Beer',
        formatId: '1', // Lata 473cc
        quantity: 150,
        unitPrice: 550,
        subtotal: 82500
      }
    ],
    totalAmount: 317500
  },
  {
    id: '4',
    saleNumber: 'V004-2024',
    customerId: '5', // Food Truck La Ruta
    date: new Date('2024-05-05'),
    status: 'Cancelled',
    items: [
      {
        id: '8',
        saleId: '4',
        productId: '1', // Lager
        productType: 'Beer',
        formatId: '2', // Barril 30L
        quantity: 2,
        unitPrice: 15000,
        subtotal: 30000
      }
    ],
    totalAmount: 30000,
    notes: 'Cancelado por el cliente debido a cambio de evento'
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

// Helper function to find customer by ID
export const findCustomerById = (id: string): Customer | undefined => {
  return customersMock.find(customer => customer.id === id);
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

// Helper function to get sale status display name
export const getSaleStatusName = (status: string): string => {
  const statusMap: Record<string, string> = {
    'Pending': 'Pendiente',
    'Delivered': 'Entregado',
    'Paid': 'Pagado',
    'Cancelled': 'Cancelado'
  };
  
  return statusMap[status] || status;
};

// Helper function to get customer type display name
export const getCustomerTypeName = (type: string): string => {
  const typeMap: Record<string, string> = {
    'Bar': 'Bar',
    'Restaurant': 'Restaurante',
    'Store': 'Tienda',
    'Individual': 'Individual',
    'Distributor': 'Distribuidor',
    'Other': 'Otro'
  };
  
  return typeMap[type] || type;
};