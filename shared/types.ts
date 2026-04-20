/**
 * Unified type exports
 * Import shared types from this single entry point.
 */

export type * from "../drizzle/schema";
export * from "./_core/errors";

// Resource entry (used across Dashboard, Home, etc.)
export type ResourceEntry = {
  id: string;
  type: 'food' | 'water' | 'material';
  category: string;
  quantity: number;
  unit: string;
  wasteAmount: number;
  date: string;
  notes?: string;
};

// User stats (used in Dashboard)
export type UserStats = {
  totalResourcesTracked: number;
  totalWasteReduced: number;
  co2Saved: number;
  waterSaved: number;
  itemsRecycled: number;
  donationsMade: number;
};

// AI Suggestions (used in Home / TrackResources)
export type AISuggestion = {
  type: string;
  title: string;
  description: string;
  impact: string;
};
export interface MarketplaceItem {
  id: string;
  title: string;
  description: string;

  category: string;

  type: 'donation' | 'auction' | 'sale';

  price?: number;        // for sale
  minBid?: number;       // for auction
  currentBid?: number;   // for auction

  imageUrl: string;      // ✅ IMPORTANT (you used this earlier)
  
  condition: 'excellent' | 'good' | 'fair' | 'poor';
  location: string;

  userId: string;
  status: 'active' | 'sold' | 'completed';

  createdDate: string;
  endDate?: string;      // auction only
}
// 📍 Pickup Point (for Google Maps markers)
// 📍 Pickup Point (USED IN MAPS)
// =============================
// 📍 Pickup Point (MAPS)
// =============================
export interface PickupPoint {
  id: string;
  name: string;
  address: string;

  lat: number;
  lng: number;

  status: 'active' | 'full' | 'closed';

  hours: string;

  acceptedTypes: ('food' | 'water' | 'material')[];
}


// =============================
// 🚛 Pickup Request (CORE LOGIC)
export interface PickupRequest {
  id: string;
  userId: string;
  resourceType: 'food' | 'water' | 'material';
  items: string[];
  quantity: number;
  pickupPointId: string;

  status: 'pending' | 'confirmed' | 'completed';

  requestDate: string;
  progress: number;

  // ✅ ADD THIS
  deliveryType: 'dropoff' | 'pickup';
}


// =============================
// ♻️ Recycling Progress (ADVANCED TRACKING)
// =============================
export type RecyclingStage =
  | 'collection'
  | 'sorting'
  | 'processing'
  | 'remanufacturing'
  | 'completed';

export interface RecyclingProgress {
  id: string;

  requestId: string;
  userId: string;

  currentStage: RecyclingStage;

  stages: {
    stage: RecyclingStage;
    completed: boolean;
    date?: string;
  }[];

  progress: number;

  createdDate: string;
  updatedDate: string;
}