import { prisma } from '@/lib/prisma';
import { InventoryAuditClient } from '@/components/inventory-audit-client';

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
    productId: s.productId,
    sku: s.product.sku,
    name: s.product.name,
    costPrice: Number(s.product.costPrice),
    warehouseId: s.warehouseId,
    systemQty: s.quantity,
  }));

  return (
    <InventoryAuditClient
      warehouses={warehouses}
      stocks={stocks}
      defaultUserId={admin?.id ?? ''}
    />
  );
}
