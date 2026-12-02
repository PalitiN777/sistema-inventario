import { prisma } from '@/lib/prisma';
import { WarehousesClient } from '@/components/warehouses-client';

export const dynamic = 'force-dynamic';

export default async function DepositosPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const rawWarehouses = await prisma.warehouse.findMany({
    include: {
      stocks: {
        where: { quantity: { gt: 0 } },
        include: { product: true },
        orderBy: { product: { name: 'asc' } },
      },
    },
    orderBy: { name: 'asc' },
  });

  const warehouses = rawWarehouses.map((wh) => ({
    id: wh.id,
    name: wh.name,
    location: wh.location,
    stocks: wh.stocks.map((st) => ({
      id: st.id,
      quantity: st.quantity,
      productSku: st.product.sku,
      productName: st.product.name,
      productUnit: st.product.unit,
    })),
  }));

  return <WarehousesClient warehouses={warehouses} error={params.error} />;
}
