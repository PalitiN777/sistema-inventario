'use client';

import * as React from 'react';
import Link from 'next/link';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from '@/components/ui/primitives';
import { AlertTriangle, ArrowUpRight, CalendarClock, DollarSign, Package, PackagePlus, X } from 'lucide-react';

export interface LowStockItem {
  id: string;
  sku: string;
  name: string;
  totalStock: number;
  minStock: number;
}

export interface ExpiringBatchItem {
  id: string;
  code: string;
  productName: string;
  productSku: string;
  quantity: number;
  expiration: string;
}

export function DashboardKpis({
  totalValueFormatted,
  productsCount,
  lowStockProducts,
  expiringBatches,
}: {
  totalValueFormatted: string;
  productsCount: number;
  lowStockProducts: LowStockItem[];
  expiringBatches: ExpiringBatchItem[];
}) {
  const [modal, setModal] = React.useState<'lowStock' | 'batches' | null>(null);

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-zinc-500">Valor Total em Estoque</CardTitle>
            <DollarSign className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalValueFormatted}</div>
            <p className="text-xs text-zinc-500">Baseado no preço de custo</p>
          </CardContent>
        </Card>

        <Link href="/produtos" className="group block cursor-pointer">
          <Card className="h-full transition-all hover:border-blue-500 hover:bg-blue-500/5">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-zinc-500 group-hover:text-blue-500">Produtos Ativos</CardTitle>
              <div className="flex items-center gap-1 text-blue-600">
                <Package className="h-4 w-4" />
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{productsCount}</div>
              <p className="text-xs text-zinc-500 group-hover:text-blue-500">Clique para ver o catálogo</p>
            </CardContent>
          </Card>
        </Link>

        <button type="button" onClick={() => setModal('lowStock')} className="group cursor-pointer text-left">
          <Card className="h-full transition-all hover:border-amber-500 hover:bg-amber-500/5">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-zinc-500 group-hover:text-amber-500">Alertas de Estoque Mínimo</CardTitle>
              <AlertTriangle className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-600">{lowStockProducts.length}</div>
              <p className="text-xs text-zinc-500 group-hover:text-amber-500">Clique para ver itens críticos</p>
            </CardContent>
          </Card>
        </button>

        <button type="button" onClick={() => setModal('batches')} className="group cursor-pointer text-left">
          <Card className="h-full transition-all hover:border-red-500 hover:bg-red-500/5">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-zinc-500 group-hover:text-red-500">Lotes Vencendo (30d)</CardTitle>
              <CalendarClock className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{expiringBatches.length}</div>
              <p className="text-xs text-zinc-500 group-hover:text-red-500">Clique para ver lotes vencidos</p>
            </CardContent>
          </Card>
        </button>
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
              <h2 className="text-lg font-bold">
                {modal === 'lowStock' ? 'Produtos Precisando de Reposição' : 'Lotes Vencidos ou Próximos (30 dias)'}
              </h2>
              <Button variant="ghost" size="icon" onClick={() => setModal(null)}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="mt-4 max-h-80 space-y-2 overflow-y-auto">
              {modal === 'lowStock' ? (
                lowStockProducts.length === 0 ? (
                  <p className="py-6 text-center text-sm text-zinc-500">Nenhum produto abaixo do estoque mínimo no momento.</p>
                ) : (
                  lowStockProducts.map((p) => (
                    <div key={p.id} className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
                      <div className="min-w-0">
                        <p className="font-mono text-xs text-zinc-500">{p.sku}</p>
                        <p className="truncate text-sm font-medium">{p.name}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <Badge variant="destructive">
                          Atual: {p.totalStock} / Mín: {p.minStock}
                        </Badge>
                        <Link href={`/movimentacoes?type=ENTRADA&productId=${p.id}`}>
                          <Button type="button" size="sm" variant="outline" className="h-7 gap-1 text-xs">
                            <PackagePlus className="h-3.5 w-3.5 text-emerald-500" /> Repor
                          </Button>
                        </Link>
                      </div>
                    </div>
                  ))
                )
              ) : expiringBatches.length === 0 ? (
                <p className="py-6 text-center text-sm text-zinc-500">Nenhum lote vencido ou próximo do vencimento.</p>
              ) : (
                expiringBatches.map((b) => {
                  const isExpired = new Date(b.expiration) < new Date();
                  return (
                    <div key={b.id} className="flex items-center justify-between rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
                      <div>
                        <p className="font-mono text-xs text-zinc-500">Lote: {b.code} • {b.productSku}</p>
                        <p className="text-sm font-medium">{b.productName}</p>
                        <p className="text-xs text-zinc-500">Qtd: {b.quantity} un.</p>
                      </div>
                      <Badge variant={isExpired ? 'destructive' : 'secondary'}>
                        {isExpired ? 'Vencido: ' : 'Vence: '}
                        {new Date(b.expiration).toLocaleDateString('pt-BR')}
                      </Badge>
                    </div>
                  );
                })
              )}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Link href={modal === 'lowStock' ? '/movimentacoes?type=ENTRADA' : '/produtos?filter=expiring'}>
                <Button variant="default" size="sm">
                  {modal === 'lowStock' ? 'Registrar Entrada Geral' : 'Ir para Produtos'}
                </Button>
              </Link>
              <Button variant="outline" size="sm" onClick={() => setModal(null)}>
                Fechar
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
