'use client';

import * as React from 'react';
import { MovementType } from '@prisma/client';
import { Badge, Card, CardContent, CardHeader, CardTitle, Input } from '@/components/ui/primitives';
import { AlertCircle, Plus, Search } from 'lucide-react';

export interface PickerProduct {
  id: string;
  sku: string;
  barcode: string | null;
  name: string;
  costPrice: number;
  unit: string;
  categoryName: string;
  totalStock: number;
  stockByWarehouse?: Record<string, number>;
}

function normalize(text: string) {
  return text.toLowerCase().replace(/[-\s_]+/g, '');
}

export function ProductPicker({
  products,
  onSelect,
  movType,
  fromWarehouseId,
  warehouseName,
}: {
  products: PickerProduct[];
  onSelect: (p: PickerProduct) => void;
  movType?: MovementType | '';
  fromWarehouseId?: string;
  warehouseName?: string;
}) {
  const [search, setSearch] = React.useState('');
  const [category, setCategory] = React.useState('');

  const categories = Array.from(new Set(products.map((p) => p.categoryName))).sort();
  const checkOriginStock = (movType === 'SAIDA' || movType === 'TRANSFERENCIA') && Boolean(fromWarehouseId);
  const qNorm = normalize(search);

  const filtered = products.filter((p) => {
    const matchText =
      !qNorm ||
      normalize(p.name).includes(qNorm) ||
      normalize(p.sku).includes(qNorm) ||
      normalize(p.id).includes(qNorm) ||
      (p.barcode && normalize(p.barcode).includes(qNorm));
    const matchCat = !category || p.categoryName === category;
    return matchText && matchCat;
  });

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-base">Selecionar Produtos (Clique para adicionar)</CardTitle>
            {checkOriginStock && warehouseName && (
              <Badge variant="secondary" className="text-xs">
                Saldo em: {warehouseName}
              </Badge>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="relative min-w-[180px] flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar SKU, nome, ID ou EAN..."
                className="pl-8"
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-9 rounded-md border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
            >
              <option value="">Todas categorias</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="grid max-h-80 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
          {filtered.map((p) => {
            const originQty = checkOriginStock && fromWarehouseId ? (p.stockByWarehouse?.[fromWarehouseId] ?? 0) : p.totalStock;
            const isOutOfStock = checkOriginStock && originQty <= 0;

            return (
              <button
                key={p.id}
                type="button"
                disabled={isOutOfStock}
                onClick={() => onSelect(p)}
                className={`flex items-center justify-between rounded-lg border p-2.5 text-left transition-colors ${
                  isOutOfStock
                    ? 'cursor-not-allowed border-red-500/30 bg-red-500/5 opacity-60'
                    : 'cursor-pointer border-zinc-200 hover:border-emerald-500 hover:bg-emerald-500/5 dark:border-zinc-800'
                }`}
              >
                <div className="min-w-0 pr-2">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-xs font-semibold text-emerald-600">{p.sku}</span>
                    <span className="truncate text-[11px] text-zinc-400">• {p.categoryName}</span>
                  </div>
                  <p className="truncate text-sm font-medium">{p.name}</p>
                  <p className={`text-xs ${isOutOfStock ? 'font-medium text-red-500' : 'text-zinc-500'}`}>
                    {checkOriginStock ? 'Na loja:' : 'Total:'}{' '}
                    <strong>{originQty} {p.unit}</strong>
                    {checkOriginStock && p.totalStock !== originQty && (
                      <span className="text-[11px] text-zinc-400"> (Geral: {p.totalStock})</span>
                    )}
                  </p>
                </div>

                {isOutOfStock ? (
                  <Badge variant="destructive" className="shrink-0 gap-1 text-[10px]">
                    <AlertCircle className="h-3 w-3" /> Zerado
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="shrink-0 gap-1">
                    <Plus className="h-3 w-3" /> Add
                  </Badge>
                )}
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
