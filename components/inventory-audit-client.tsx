'use client';

import * as React from 'react';
import { registerStockMovement } from '@/actions/inventory';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/primitives';
import { CheckCircle2, ClipboardCheck } from 'lucide-react';

interface StockRow {
  productId: string;
  sku: string;
  name: string;
  costPrice: number;
  warehouseId: string;
  systemQty: number;
}

export function InventoryAuditClient({
  warehouses,
  stocks,
  defaultUserId,
}: {
  warehouses: { id: string; name: string }[];
  stocks: StockRow[];
  defaultUserId: string;
}) {
  const [selectedWh, setSelectedWh] = React.useState(warehouses[0]?.id || '');
  const [counts, setCounts] = React.useState<Record<string, string>>({});
  const [showDiff, setShowDiff] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [msg, setMsg] = React.useState('');

  const whStocks = stocks.filter((s) => s.warehouseId === selectedWh);

  const diffs = whStocks
    .map((item) => {
      const counted = counts[item.productId] !== undefined && counts[item.productId] !== ''
        ? Number(counts[item.productId])
        : item.systemQty;
      const diff = counted - item.systemQty;
      return { ...item, counted, diff };
    })
    .filter((d) => d.diff !== 0);

  async function handleApplyAdjustments() {
    if (diffs.length === 0) return;
    setLoading(true);
    setMsg('');
    try {
      for (const item of diffs) {
        const isPositive = item.diff > 0;
        await registerStockMovement({
          type: 'AJUSTE',
          quantity: Math.abs(item.diff),
          unitCost: item.costPrice,
          reason: `Balanço Físico (Sistema: ${item.systemQty} -> Contado: ${item.counted})`,
          userId: defaultUserId,
          productId: item.productId,
          toWarehouseId: isPositive ? selectedWh : null,
          fromWarehouseId: !isPositive ? selectedWh : null,
        });
      }
      setCounts({});
      setShowDiff(false);
      setMsg('Ajustes de inventário aplicados com sucesso!');
    } catch (e: unknown) {
      setMsg(e instanceof Error ? e.message : 'Erro ao aplicar ajustes.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Balanço Físico (Contagem Cega)</h1>
        <p className="text-sm text-zinc-500">
          Informe as quantidades contadas fisicamente para identificar divergências e ajustar o saldo.
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <ClipboardCheck className="h-5 w-5 text-emerald-600" />
            <select
              value={selectedWh}
              onChange={(e) => {
                setSelectedWh(e.target.value);
                setCounts({});
                setShowDiff(false);
              }}
              className="h-9 rounded-md border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
            >
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>
          </div>
          <Button variant="outline" onClick={() => setShowDiff(!showDiff)}>
            {showDiff ? 'Ocultar Saldo do Sistema (Modo Cego)' : 'Revelar Divergências'}
          </Button>
        </CardHeader>

        <CardContent className="space-y-4">
          {msg && (
            <div className="rounded-md bg-emerald-500/15 p-3 text-sm text-emerald-600">{msg}</div>
          )}

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>SKU</TableHead>
                <TableHead>Produto</TableHead>
                <TableHead className="w-36">Qtd. Contada</TableHead>
                {showDiff && <TableHead>Saldo Sistema</TableHead>}
                {showDiff && <TableHead>Divergência</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {whStocks.map((item) => {
                const rawVal = counts[item.productId];
                const counted = rawVal !== undefined && rawVal !== '' ? Number(rawVal) : item.systemQty;
                const diff = counted - item.systemQty;
                return (
                  <TableRow key={item.productId}>
                    <TableCell className="font-mono text-xs">{item.sku}</TableCell>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        min={0}
                        placeholder="Contar..."
                        value={rawVal ?? ''}
                        onChange={(e) => setCounts((p) => ({ ...p, [item.productId]: e.target.value }))}
                      />
                    </TableCell>
                    {showDiff && <TableCell>{item.systemQty}</TableCell>}
                    {showDiff && (
                      <TableCell>
                        {diff === 0 ? (
                          <Badge variant="secondary">OK (0)</Badge>
                        ) : diff > 0 ? (
                          <Badge variant="default">Sobra (+{diff})</Badge>
                        ) : (
                          <Badge variant="destructive">Falta ({diff})</Badge>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          {showDiff && diffs.length > 0 && (
            <div className="flex justify-end pt-2">
              <Button onClick={handleApplyAdjustments} disabled={loading} className="gap-2">
                <CheckCircle2 className="h-4 w-4" />
                {loading ? 'Ajustando...' : `Aprovar ${diffs.length} Ajuste(s) de Estoque`}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
