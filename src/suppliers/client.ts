import { config } from '../config';
import { logger } from '../logger';
import { Hotel, SupplierId, SupplierOffer } from '../types';

const SUPPLIER_LABEL: Record<SupplierId, string> = {
  A: 'Supplier A',
  B: 'Supplier B',
};

export async function fetchFromSupplier(supplier: SupplierId, city: string): Promise<SupplierOffer[]> {
  const url = `${config.supplierBaseUrl}/supplier${supplier}/hotels?city=${encodeURIComponent(city)}`;
  const res = await fetch(url);

  if (!res.ok) {
    throw new Error(`Supplier ${supplier} responded with ${res.status}`);
  }

  const hotels = (await res.json()) as Hotel[];
  logger.debug({ supplier, city, count: hotels.length }, 'fetched supplier hotels');

  return hotels.map((h) => ({
    name: h.name,
    price: h.price,
    commissionPct: h.commissionPct,
    supplier: SUPPLIER_LABEL[supplier],
  }));
}

export async function pingSupplier(supplier: SupplierId): Promise<boolean> {
  const url = `${config.supplierBaseUrl}/supplier${supplier}/hotels?city=__health__`;
  try {
    const res = await fetch(url);
    return res.ok;
  } catch (err) {
    logger.warn({ supplier, err }, 'supplier health check failed');
    return false;
  }
}
