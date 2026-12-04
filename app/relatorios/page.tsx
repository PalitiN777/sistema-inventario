import { prisma } from '@/lib/prisma';
import { ReportsClient, AbcItem } from '@/components/reports-client';

export const dynamic = 'force-dynamic';
export default async function RelatoriosPage() {
  const products = await prisma.product.findMany({
    include: { stocks: true, category: true },
  });

  const valued = products
    .map((p) => {
      const quantity = p.stocks.reduce((acc, s) => acc + s.quantity, 0);
      const unitCost = Number(p.costPrice);
      const totalValue = quantity * unitCost;
      return {
        sku: p.sku,
        name: p.name,
        category: p.category.name,
        quantity,
        unitCost,
        totalValue,
      };
    })
    .sort((a, b) => b.totalValue - a.totalValue);

  const grandTotal = valued.reduce((acc, i) => acc + i.totalValue, 0) || 1;
  let running = 0;

  const abcItems: AbcItem[] = valued.map((item) => {
    const sharePercent = (item.totalValue / grandTotal) * 100;
    running += sharePercent;
    const classification: 'A' | 'B' | 'C' =
      running <= 80 ? 'A' : running <= 95 ? 'B' : 'C';

    return {
      ...item,
      sharePercent,
      cumulativePercent: Math.min(running, 100),
      classification,
    };
  });

  return <ReportsClient items={abcItems} />;
}
