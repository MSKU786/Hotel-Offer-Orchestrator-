import { Router } from 'express';
import { getSupplierHotels } from '../suppliers/data';
import { SupplierId } from '../types';

export const suppliersRouter = Router();

function isDown(supplier: SupplierId, downQuery: unknown): boolean {
  const envDown = process.env[`SUPPLIER_${supplier}_DOWN`] === 'true';
  const queryDown = String(downQuery ?? '').toLowerCase() === 'true';
  return envDown || queryDown;
}

function handle(supplier: SupplierId) {
  return (req: import('express').Request, res: import('express').Response) => {
    if (isDown(supplier, req.query.down)) {
      return res.status(503).json({ error: `Supplier ${supplier} is unavailable` });
    }
    const city = String(req.query.city ?? '');
    return res.json(getSupplierHotels(supplier, city));
  };
}

suppliersRouter.get('/supplierA/hotels', handle('A'));
suppliersRouter.get('/supplierB/hotels', handle('B'));
