export type PGType = 'Boys PG' | 'Girls PG' | 'Co-living';
export type PGFilterType = 'Any Type' | PGType;
export type UserRole = 'student' | 'owner';
export type OccupancyType = 'Single Sharing' | 'Double Sharing' | 'Triple Sharing';
export type InquiryStatus = 'pending' | 'contacted' | 'closed';

export type PageRoute =
  | 'home'
  | 'explore'
  | 'details'
  | 'wishlist'
  | 'about'
  | 'contact'
  | 'auth'
  | 'terms'
  | 'privacy'
  | 'help';

export interface OccupancyPhotos {
  single?: string;
  double?: string;
}

export interface OccupancyRent {
  single?: number;
  double?: number;
}

export interface PGListing {
  id: string;
  ownerId: string;
  name: string;
  city: string;
  locality: string;
  address: string;
  pgType: PGType;
  monthlyRent: number;
  securityDeposit: number;
  rating: number;
  reviewCount: number;
  description: string;
  imageUrl: string;
  gallery: string[];
  occupancyPhotos?: OccupancyPhotos;
  occupancyRent?: OccupancyRent;
  primaryOccupancy?: 'Single Sharing' | 'Double Sharing';
  amenities: string[];
  roomTypes: string[];
  rules: string[];
  nearbyLandmarks: string[];
  ownerName: string;
  featured: boolean;
  verified: boolean;
  isPublished: boolean;
  isFromFirestore?: boolean;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  city?: string;
}

export interface UserPrivateInfo {
  userId: string;
  email: string;
  phone?: string;
  preferredCity?: string;
}

export interface FavoriteRecord {
  userId: string;
  listingId: string;
  listingName: string;
  city: string;
  monthlyRent: number;
  createdAt?: unknown;
}

export interface InquiryRecord {
  id: string;
  userId: string;
  listingId: string;
  listingName: string;
  city: string;
  fullName: string;
  phone: string;
  email: string;
  moveInDate: string;
  occupancyType: OccupancyType;
  message: string;
  status: InquiryStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SearchFilters {
  query: string;
  city: string;
  pgType: PGFilterType;
  minRent: number;
  maxRent: number;
  amenities: string[];
  sortBy: 'featured' | 'price_asc' | 'price_desc' | 'rating_desc';
}

export interface CityInfo {
  name: string;
  tagline: string;
  landmark: string;
  imageUrl: string;
  pgCountLabel: string;
  startingRent: number;
}
