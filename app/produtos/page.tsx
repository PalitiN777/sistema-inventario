import { prisma } from '@/lib/prisma';
import { ProductsClient } from '@/components/products-client';

export const dynamic = 'force-dynamic';

export default async function ProdutosPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const params = await searchParams;
  const thirtyDaysFromNow = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  const [rawProducts, categories, suppliers] = await Promise.all([
    prisma.product.findMany({
      include: {
        stocks: true,
        category: true,
        batches: true,
        movements: {
          take: 30,
          orderBy: { date: 'desc' },
          include: {
            user: true,
            fromWarehouse: true,
            toWarehouse: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    }),
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
    prisma.supplier.findMany({ orderBy: { name: 'asc' } }),
  ]);

  const products = rawProducts.map((p) => ({
    id: p.id,
    sku: p.sku,
    barcode: p.barcode,
    name: p.name,
    description: p.description,
    image: p.image,
    unit: p.unit,
    costPrice: Number(p.costPrice),
    salePrice: Number(p.salePrice),
    minStock: p.minStock,
    totalStock: p.stocks.reduce((acc, s) => acc + s.quantity, 0),
    categoryId: p.categoryId,
    categoryName: p.category.name,
    supplierId: p.supplierId,
    hasExpiringBatch: p.batches.some(
      (b) => b.expiration !== null && new Date(b.expiration) <= thirtyDaysFromNow
    ),
    movements: p.movements.map((m) => ({
      id: m.id,
      date: m.date.toISOString(),
      type: m.type,
      quantity: m.quantity,
      reason: m.reason,
      fromWarehouse: m.fromWarehouse?.name ?? null,
      toWarehouse: m.toWarehouse?.name ?? null,
      userName: m.user.name,
    })),
  }));

  return (
    <ProductsClient
      products={products}
      categories={categories}
      suppliers={suppliers}
      initialFilter={params.filter}
    />
  );
}
