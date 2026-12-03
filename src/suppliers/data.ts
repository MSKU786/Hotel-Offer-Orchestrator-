import { Hotel, SupplierId } from '../types';

const SUPPLIER_A: Record<string, Hotel[]> = {
  delhi: [
    { hotelId: 'a1', name: 'Holtin', price: 6000, city: 'delhi', commissionPct: 10 },
    { hotelId: 'a2', name: 'Radison', price: 5900, city: 'delhi', commissionPct: 13 },
    { hotelId: 'a3', name: 'Tajs', price: 7000, city: 'delhi', commissionPct: 15 },
  ],
  mumbai: [
    { hotelId: 'a4', name: 'Oberio', price: 8200, city: 'mumbai', commissionPct: 12 },
    { hotelId: 'a5', name: 'SeaView', price: 4500, city: 'mumbai', commissionPct: 8 },
  ],
};

const SUPPLIER_B: Record<string, Hotel[]> = {
  delhi: [
    { hotelId: 'b1', name: 'Holtin', price: 5340, city: 'delhi', commissionPct: 20 },
    { hotelId: 'b2', name: 'Radison', price: 6100, city: 'delhi', commissionPct: 11 },
    { hotelId: 'b3', name: 'Marriat', price: 4800, city: 'delhi', commissionPct: 18 },
  ],
  mumbai: [
    { hotelId: 'b4', name: 'Oberio', price: 7900, city: 'mumbai', commissionPct: 14 },
    { hotelId: 'b5', name: 'SeaView', price: 4700, city: 'mumbai', commissionPct: 9 },
  ],
};

export function getSupplierHotels(supplier: SupplierId, city: string): Hotel[] {
  const catalog = supplier === 'A' ? SUPPLIER_A : SUPPLIER_B;
  return catalog[city.trim().toLowerCase()] ?? [];
}
