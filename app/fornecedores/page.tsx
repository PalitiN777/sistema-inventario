import { prisma } from '@/lib/prisma';
import { SuppliersClient } from '@/components/suppliers-client';

export const dynamic = 'force-dynamic';

export default async function FornecedoresPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const [rawSuppliers, categories] = await Promise.all([
    prisma.supplier.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { name: 'asc' },
    }),
    prisma.category.findMany({
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    }),
  ]);

  const suppliers = rawSuppliers.map((sup) => ({
    id: sup.id,
    name: sup.name,
    contact: sup.contact,
    productsCount: sup._count.products,
  }));

  return <SuppliersClient suppliers={suppliers} categories={categories} error={params.error} />;
}
