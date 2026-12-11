export type RoleCode =
  | 'CUSTOMER'
  | 'SUPER_ADMIN'
  | 'ADMIN'
  | 'OPERATIONS'
  | 'FINANCE'
  | 'CONTENT_MANAGER'
  | 'PARTNER';

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  avatarUrl?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  roleCode: RoleCode;
  roleName: string;
  permissions: string[];
  partnerId?: string | null;
  partnerStatus?: string | null;
  customerProfile?: {
    city?: string;
    state?: string;
    country?: string;
    loyaltyPoints?: number;
  } | null;
}

export interface Destination {
  id: string;
  name: string;
  slug: string;
  tagline?: string;
  description: string;
  coverImageUrl: string;
  bestTimeToVisit?: string;
  travelInfo?: string;
  isFeatured: boolean;
  isPublished: boolean;
  state: { id: string; name: string; code: string };
  district?: { id: string; name: string } | null;
  attractions?: Array<{ name: string; description?: string; imageUrl?: string }>;
  _count?: { properties: number; packages: number; experiences: number };
}

export interface RoomType {
  id: string;
  name: string;
  description?: string;
  maxAdults: number;
  maxChildren: number;
  totalRooms: number;
  bedType?: string;
  roomSizeSqFt?: number;
  basePrice: number | string;
  imageUrl?: string;
}

export interface Property {
  id: string;
  name: string;
  slug: string;
  category: string;
  ownershipType: 'SEAESTA_OWNED' | 'PARTNER_OWNED';
  destinationId: string;
  destination?: Destination;
  partner?: { id: string; businessName: string } | null;
  shortDescription: string;
  description: string;
  address: string;
  checkInTime: string;
  checkOutTime: string;
  houseRules?: string;
  cancellationPolicy?: string;
  instantBooking: boolean;
  isFeatured: boolean;
  status: 'DRAFT' | 'PENDING_APPROVAL' | 'PUBLISHED' | 'ARCHIVED';
  basePrice: number | string;
  currency: string;
  ratingAvg: number | string;
  reviewCount: number;
  images: Array<{ id: string; imageUrl: string; isPrimary: boolean; caption?: string }>;
  amenities: Array<{ amenity: { id: string; name: string; icon?: string } }>;
  roomTypes: RoomType[];
  mealPlans: Array<{ id: string; code: string; name: string; pricePerDay: number | string }>;
  reviews?: Array<{
    id: string;
    rating: number;
    title?: string;
    comment: string;
    createdAt: string;
    user: { fullName: string };
  }>;
}

export interface HolidayPackage {
  id: string;
  name: string;
  slug: string;
  category: string;
  durationDays: number;
  durationNights: number;
  startingPrice: number | string;
  currency: string;
  coverImageUrl: string;
  destination?: Destination;
  highlights?: string[];
  inclusions?: string[];
  exclusions?: string[];
  terms?: string;
  isCustomizable: boolean;
  isFeatured: boolean;
  isPublished: boolean;
  itineraries?: Array<{
    id: string;
    dayNumber: number;
    title: string;
    description: string;
    meals?: string;
    stayInfo?: string;
  }>;
  components?: Array<{
    id: string;
    componentType: string;
    title: string;
    description?: string;
    unitPrice: number | string;
    isOptional: boolean;
  }>;
}

export interface Booking {
  id: string;
  bookingCode: string;
  status: 'PENDING' | 'CONFIRMED' | 'PARTIALLY_CONFIRMED' | 'REJECTED' | 'CANCELLED' | 'COMPLETED';
  paymentStatus: 'UNPAID' | 'PENDING_VERIFICATION' | 'PARTIALLY_PAID' | 'PAID' | 'REFUNDED' | 'PARTIALLY_REFUNDED';
  subtotal: number | string;
  taxAmount: number | string;
  discountAmount: number | string;
  totalAmount: number | string;
  currency: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  specialRequests?: string;
  createdAt: string;
  items: Array<{
    id: string;
    itemType: 'STAY' | 'PACKAGE' | 'TRANSPORT' | 'EXPERIENCE';
    title: string;
    checkInDate?: string;
    checkOutDate?: string;
    quantity: number;
    adults: number;
    children: number;
    mealPlanCode?: string;
    totalPrice: number | string;
    status: string;
  }>;
  payments?: Array<{
    id: string;
    paymentCode: string;
    amount: number | string;
    channel: string;
    status: string;
    createdAt: string;
  }>;
  statusHistory?: Array<{
    id: string;
    fromStatus?: string;
    toStatus: string;
    reason?: string;
    createdAt: string;
  }>;
}
