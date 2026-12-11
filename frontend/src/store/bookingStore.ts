import { create } from 'zustand';

export interface CheckoutItem {
  itemType: 'STAY' | 'PACKAGE' | 'TRANSPORT' | 'EXPERIENCE';
  title: string;
  subtitle?: string;
  imageUrl?: string;
  roomTypeId?: string;
  packageId?: string;
  transportId?: string;
  experienceId?: string;
  checkInDate?: string;
  checkOutDate?: string;
  quantity: number;
  adults: number;
  children: number;
  mealPlanCode?: string;
  estimatedTotal: number;
  metadata?: Record<string, unknown>;
}

interface BookingStoreState {
  searchQuery: {
    destination: string;
    checkIn: string;
    checkOut: string;
    rooms: number;
    guests: number;
  };
  checkoutItems: CheckoutItem[];
  setSearchQuery: (q: Partial<BookingStoreState['searchQuery']>) => void;
  setCheckoutItems: (items: CheckoutItem[]) => void;
  addCheckoutItem: (item: CheckoutItem) => void;
  clearCheckout: () => void;
}

const today = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
const twoDaysLater = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);

export const useBookingStore = create<BookingStoreState>((set) => ({
  searchQuery: {
    destination: '',
    checkIn: today,
    checkOut: twoDaysLater,
    rooms: 1,
    guests: 2,
  },
  checkoutItems: [],
  setSearchQuery: (q) => set((state) => ({ searchQuery: { ...state.searchQuery, ...q } })),
  setCheckoutItems: (items) => set({ checkoutItems: items }),
  addCheckoutItem: (item) => set((state) => ({ checkoutItems: [...state.checkoutItems, item] })),
  clearCheckout: () => set({ checkoutItems: [] }),
}));
