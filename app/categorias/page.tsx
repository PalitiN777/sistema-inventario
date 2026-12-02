import { prisma } from '@/lib/prisma';
import { CategoriesClient } from '@/components/categories-client';

export const dynamic = 'force-dynamic';

export default async function CategoriasPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const [rawCategories, suppliers] = await Promise.all([
    prisma.category.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { name: 'asc' },
    }),
    prisma.supplier.findMany({
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    }),
  ]);

  const categories = rawCategories.map((cat) => ({
    id: cat.id,
    name: cat.name,
    productsCount: cat._count.products,
  }));

  return <CategoriesClient categories={categories} suppliers={suppliers} error={params.error} />;
}
