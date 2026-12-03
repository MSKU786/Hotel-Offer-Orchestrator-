export type SupplierId = 'A' | 'B';

export interface Hotel {
  hotelId: string;
  name: string;
  price: number;
  city: string;
  commissionPct: number;
}

export interface SupplierOffer {
  name: string;
  price: number;
  commissionPct: number;
  supplier: string;
}

export interface BestOffer {
  name: string;
  price: number;
  supplier: string;
  commissionPct: number;
}

export interface HotelQuery {
  city: string;
  minPrice?: number;
  maxPrice?: number;
}
