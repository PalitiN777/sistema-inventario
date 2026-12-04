'use server';

import { prisma } from '@/lib/prisma';
import { GlobalSearchData } from '@/components/global-search-modal';

export async function fetchGlobalSearchData(): Promise<GlobalSearchData> {
  const [products, warehouses, suppliers, categories, users] = await Promise.all([
    prisma.product.findMany({
      select: { id: true, sku: true, barcode: true, name: true },
      orderBy: { name: 'asc' },
    }).catch(() => []),
    prisma.warehouse.findMany({
      select: { id: true, name: true, location: true },
      orderBy: { name: 'asc' },
    }).catch(() => []),
    prisma.supplier.findMany({
      select: { id: true, name: true, contact: true },
      orderBy: { name: 'asc' },
    }).catch(() => []),
    prisma.category.findMany({
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    }).catch(() => []),
    prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true },
      orderBy: { name: 'asc' },
    }).catch(() => []),
  ]);

  return { products, warehouses, suppliers, categories, users };
}
