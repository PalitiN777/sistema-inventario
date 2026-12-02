import { prisma } from '@/lib/prisma';
import { LabelsClient } from '@/components/labels-client';

export const dynamic = 'force-dynamic';

export default async function EtiquetasPage({
  searchParams,
}: {
  searchParams: Promise<{ productId?: string }>;
}) {
  const params = await searchParams;
  const rawProducts = await prisma.product.findMany({
    include: { category: true, supplier: true },
    orderBy: { name: 'asc' },
  });

  const products = rawProducts.map((p) => ({
    id: p.id,
    sku: p.sku,
    barcode: p.barcode,
    name: p.name,
    salePrice: Number(p.salePrice),
    categoryName: p.category.name,
    supplierName: p.supplier?.name || '',
  }));

  return <LabelsClient products={products} initialProductId={params.productId} />;
}
