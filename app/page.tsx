import { prisma } from '@/lib/prisma';
import { getInventoryAlerts } from '@/actions/inventory';
import { MovementsChart } from '@/components/movements-chart';
import { DashboardKpis } from '@/components/dashboard-kpis';
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/primitives';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const [products, alerts, recentMovements, last30DaysMovements] = await Promise.all([
    prisma.product.findMany({ include: { stocks: true } }),
    getInventoryAlerts(),
    prisma.stockMovement.findMany({
      take: 10,
      orderBy: { date: 'desc' },
      include: {
        product: true,
        user: true,
        fromWarehouse: true,
        toWarehouse: true,
      },
    }),
    prisma.stockMovement.findMany({
      where: {
        date: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
      },
      orderBy: { date: 'asc' },
    }),
  ]);

  const totalInventoryValue = products.reduce((acc, p) => {
    const qty = p.stocks.reduce((sum, s) => sum + s.quantity, 0);
    return acc + qty * Number(p.costPrice);
  }, 0);

  const chartMap = new Map<string, { date: string; entradas: number; saidas: number }>();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    const label = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
    chartMap.set(label, { date: label, entradas: 0, saidas: 0 });
  }

  for (const mov of last30DaysMovements) {
    const label = new Date(mov.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
    const entry = chartMap.get(label);
    if (entry) {
      if (mov.type === 'ENTRADA') entry.entradas += mov.quantity;
      if (mov.type === 'SAIDA') entry.saidas += mov.quantity;
    }
  }

  const lowStockList = alerts.lowStockProducts.map((p) => ({
    id: p.id,
    sku: p.sku,
    name: p.name,
    totalStock: p.totalStock,
    minStock: p.minStock,
  }));

  const expiringList = alerts.expiringBatches.map((b) => ({
    id: b.id,
    code: ('batchNumber' in b && typeof b.batchNumber === 'string' ? b.batchNumber : b.id.slice(0, 8).toUpperCase()),
    productName: b.product.name,
    productSku: b.product.sku,
    quantity: b.quantity,
    expiration: b.expiration!.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard Executivo</h1>
        <p className="text-sm text-zinc-500">Visão geral do inventário, alertas críticos e fluxo dos últimos 30 dias.</p>
      </div>

      <DashboardKpis
        totalValueFormatted={totalInventoryValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
        productsCount={products.length}
        lowStockProducts={lowStockList}
        expiringBatches={expiringList}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Entradas vs. Saídas (Últimos 30 dias)</CardTitle>
        </CardHeader>
        <CardContent>
          <MovementsChart data={Array.from(chartMap.values())} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Últimas 10 Movimentações</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Produto</TableHead>
                <TableHead>Qtd.</TableHead>
                <TableHead>Origem / Destino</TableHead>
                <TableHead>Responsável</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentMovements.map((mov) => (
                <TableRow key={mov.id}>
                  <TableCell className="text-xs text-zinc-500">
                    {new Date(mov.date).toLocaleDateString('pt-BR')}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        mov.type === 'ENTRADA'
                          ? 'default'
                          : mov.type === 'SAIDA'
                          ? 'destructive'
                          : 'secondary'
                      }
                    >
                      {mov.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">{mov.product.name}</TableCell>
                  <TableCell>{mov.quantity}</TableCell>
                  <TableCell className="text-xs text-zinc-500">
                    {mov.fromWarehouse?.name ?? '—'} → {mov.toWarehouse?.name ?? '—'}
                  </TableCell>
                  <TableCell className="text-xs">{mov.user.name}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
