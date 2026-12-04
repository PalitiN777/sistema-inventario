import { prisma } from '@/lib/prisma';
import { PhysicalInventoryClient } from '@/components/physical-inventory-client';

export const dynamic = 'force-dynamic';

export default async function InventarioFisicoPage() {
  const [warehouses, rawStocks, admin] = await Promise.all([
    prisma.warehouse.findMany({ orderBy: { name: 'asc' } }),
    prisma.productStock.findMany({
      include: { product: true },
      orderBy: { product: { name: 'asc' } },
    }),
    prisma.user.findFirst({ where: { role: 'ADMIN' } }),
  ]);

  const stocks = rawStocks.map((s) => ({
    id: s.id,
    warehouseId: s.warehouseId,
    productId: s.productId,
    productSku: s.product.sku,
    productName: s.product.name,
    unit: s.product.unit,
    systemQty: s.quantity,
  }));

  return (
    <PhysicalInventoryClient
      warehouses={warehouses}
      stocks={stocks}
      defaultUserId={admin?.id ?? ''}
    />
  );
}
