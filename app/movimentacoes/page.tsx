import { prisma } from '@/lib/prisma';
import { MovementType } from '@prisma/client';
import { MovementsClient } from '@/components/movements-client';

export const dynamic = 'force-dynamic';

export default async function MovimentacoesPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; productId?: string }>;
}) {
  const params = await searchParams;
  const initialType: MovementType =
    params.type === 'ENTRADA' || params.type === 'TRANSFERENCIA' ? params.type : 'SAIDA';

  const [rawProducts, warehouses, rawMovements, defaultUser] = await Promise.all([
    prisma.product.findMany({
      include: { category: true, stocks: true },
      orderBy: { name: 'asc' },
    }),
    prisma.warehouse.findMany({ orderBy: { name: 'asc' } }),
    prisma.stockMovement.findMany({
      take: 100,
      orderBy: { date: 'desc' },
      include: {
        product: true,
        user: true,
        fromWarehouse: true,
        toWarehouse: true,
      },
    }),
    prisma.user.findFirst({ where: { role: 'ADMIN' } }),
  ]);

  const products = rawProducts.map((p) => {
    const stockByWarehouse: Record<string, number> = {};
    for (const s of p.stocks) {
      stockByWarehouse[s.warehouseId] = s.quantity;
    }

    return {
      id: p.id,
      sku: p.sku,
      barcode: p.barcode,
      name: p.name,
      costPrice: Number(p.costPrice),
      unit: p.unit,
      categoryName: p.category.name,
      totalStock: p.stocks.reduce((acc, s) => acc + s.quantity, 0),
      stockByWarehouse,
    };
  });

  const movements = rawMovements.map((m) => ({
    id: m.id,
    date: m.date.toISOString(),
    type: m.type,
    quantity: m.quantity,
    unitCost: Number(m.unitCost),
    reason: m.reason,
    productName: m.product.name,
    productSku: m.product.sku,
    fromWarehouseName: m.fromWarehouse?.name ?? null,
    toWarehouseName: m.toWarehouse?.name ?? null,
    userName: m.user.name,
  }));

  return (
    <MovementsClient
      products={products}
      warehouses={warehouses}
      movements={movements}
      defaultUserId={defaultUser?.id ?? ''}
      initialType={initialType}
      initialProductId={params.productId}
    />
  );
}
