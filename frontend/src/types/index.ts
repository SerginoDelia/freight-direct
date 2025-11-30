// User types
export type UserRole = 'SHIPPER' | 'CARRIER';
export type UserStatus = 'PENDING_VERIFICATION' | 'ACTIVE' | 'SUSPENDED' | 'BANNED';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
}

// Profile types
export interface ShipperProfile {
  id: string;
  userId: string;
  companyName?: string;
  mcNumber?: string;
  dotNumber?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  totalLoadsPosted: number;
  averageRating?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CarrierProfile {
  id: string;
  userId: string;
  companyName?: string;
  mcNumber: string;
  dotNumber?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  equipmentTypes: string[];
  insuranceExpiresAt?: string;
  totalLoadsCompleted: number;
  averageRating?: number;
  createdAt: string;
  updatedAt: string;
}

// Load types
export type LoadStatus = 
  | 'DRAFT'
  | 'OPEN'
  | 'OFFERS_RECEIVED'
  | 'AWARDED'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'CANCELLED';

export type EquipmentType = 
  | 'DRY_VAN'
  | 'REEFER'
  | 'FLATBED'
  | 'STEP_DECK'
  | 'POWER_ONLY'
  | 'BOX_TRUCK'
  | 'HOTSHOT'
  | 'OTHER';

export interface Load {
  id: string;
  shipperId: string;
  referenceNumber: string;
  
  // Pickup info
  pickupAddressLine1: string;
  pickupAddressLine2?: string;
  pickupCity: string;
  pickupState: string;
  pickupZip: string;
  pickupDate: string;
  pickupTimeStart?: string;
  pickupTimeEnd?: string;
  
  // Delivery info
  deliveryAddressLine1: string;
  deliveryAddressLine2?: string;
  deliveryCity: string;
  deliveryState: string;
  deliveryZip: string;
  deliveryDate: string;
  deliveryTimeStart?: string;
  deliveryTimeEnd?: string;
  
  // Load details
  equipmentType: EquipmentType;
  weight: number;
  commodity?: string;
  specialInstructions?: string;
  
  // Pricing
  budgetMin?: number;
  budgetMax?: number;
  
  // Status
  status: LoadStatus;
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
  
  // Relations (optional)
  shipper?: ShipperProfile & { user: User };
  _count?: {
    offers: number;
  };
}

// Offer types
export type OfferStatus = 
  | 'PENDING'
  | 'COUNTERED'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'WITHDRAWN'
  | 'EXPIRED';

export interface NegotiationHistoryItem {
  actor: 'carrier' | 'shipper';
  rate: number;
  message?: string;
  timestamp: string;
}

export interface Offer {
  id: string;
  loadId: string;
  carrierId: string;
  rateOffered: number;
  currentRate: number;
  message?: string;
  negotiationHistory: NegotiationHistoryItem[];
  status: OfferStatus;
  expiresAt?: string;
  createdAt: string;
  updatedAt: string;
  
  // Relations (optional)
  load?: Load;
  carrier?: CarrierProfile & { user: User };
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Auth types
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: UserRole;
}

// Form types
export interface CreateLoadForm {
  pickupAddressLine1: string;
  pickupAddressLine2?: string;
  pickupCity: string;
  pickupState: string;
  pickupZip: string;
  pickupDate: string;
  pickupTimeStart?: string;
  pickupTimeEnd?: string;
  
  deliveryAddressLine1: string;
  deliveryAddressLine2?: string;
  deliveryCity: string;
  deliveryState: string;
  deliveryZip: string;
  deliveryDate: string;
  deliveryTimeStart?: string;
  deliveryTimeEnd?: string;
  
  equipmentType: EquipmentType;
  weight: number;
  commodity?: string;
  specialInstructions?: string;
  budgetMin?: number;
  budgetMax?: number;
}

export interface CreateOfferForm {
  loadId: string;
  rateOffered: number;
  message?: string;
}

export interface CounterOfferForm {
  offerId: string;
  newRate: number;
  message?: string;
}

