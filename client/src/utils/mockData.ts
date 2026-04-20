import { PickupPoint } from '../types';

// Mock pickup points in various locations
export const MOCK_PICKUP_POINTS: PickupPoint[] = [
  {
    id: 'pp1',
    name: 'Central Recycling Hub',
    address: '123 Green Street, Downtown',
    lat: 40.7580,
    lng: -73.9855,
    acceptedTypes: ['food', 'water', 'material'],
    hours: 'Mon-Sat: 8AM-6PM',
    status: 'active',
  },
  {
    id: 'pp2',
    name: 'EcoPoint North',
    address: '456 Eco Avenue, Northside',
    lat: 40.7614,
    lng: -73.9776,
    acceptedTypes: ['material', 'water'],
    hours: 'Mon-Fri: 9AM-5PM',
    status: 'active',
  },
  {
    id: 'pp3',
    name: 'Community Food Recovery',
    address: '789 Community Blvd, Westside',
    lat: 40.7489,
    lng: -73.9680,
    acceptedTypes: ['food'],
    hours: 'Daily: 7AM-7PM',
    status: 'active',
  },
  {
    id: 'pp4',
    name: 'Materials Recovery Facility',
    address: '321 Industrial Road, Eastside',
    lat: 40.7527,
    lng: -73.9772,
    acceptedTypes: ['material'],
    hours: 'Mon-Sat: 6AM-8PM',
    status: 'full',
  },
  {
    id: 'pp5',
    name: 'Green Waste Center',
    address: '555 Sustainability Lane, Southside',
    lat: 40.7450,
    lng: -73.9910,
    acceptedTypes: ['food', 'water', 'material'],
    hours: 'Mon-Sun: 24/7',
    status: 'active',
  },
];

export const RESOURCE_CATEGORIES = {
  food: [
    'Fruits & Vegetables',
    'Grains & Bread',
    'Dairy Products',
    'Meat & Protein',
    'Canned Goods',
    'Leftovers',
    'Other Food',
  ],
  water: [
    'Bottled Water',
    'Tap Water Usage',
    'Rainwater Collected',
    'Greywater',
    'Other Water',
  ],
  material: [
    'Plastic',
    'Paper & Cardboard',
    'Glass',
    'Metal',
    'Electronics',
    'Textiles',
    'Wood',
    'Other Materials',
  ],
};

export const RECYCLING_STAGES = [
  { name: 'Collection', description: 'Item picked up from location' },
  { name: 'Sorting', description: 'Materials categorized and sorted' },
  { name: 'Processing', description: 'Materials cleaned and prepared' },
  { name: 'Remanufacturing', description: 'Creating new products' },
  { name: 'Completed', description: 'Ready for reuse' },
];
