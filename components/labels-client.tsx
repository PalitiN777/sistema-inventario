'use client';

import * as React from 'react';
import { LabelsSheet } from '@/components/labels-sheet';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Input } from '@/components/ui/primitives';
import { CheckSquare, Eraser, FilterX, Minus, Plus, Printer, Search, Square } from 'lucide-react';

export interface LabelProduct {
  id: string;
  sku: string;
  barcode: string | null;
  name: string;
  salePrice: number;
  categoryName: string;
  supplierName: string;
}

export function LabelsClient({
  products,
  initialProductId,
}: {
  products: LabelProduct[];
  initialProductId?: string;
}) {
  const [search, setSearch] = React.useState('');
  const [categoryFilter, setCategoryFilter] = React.useState('');
  const [supplierFilter, setSupplierFilter] = React.useState('');
  const [quantities, setQuantities] = React.useState<Record<string, number>>(() => {
    if (initialProductId && products.some((p) => p.id === initialProductId)) {
      return { [initialProductId]: 1 };
    }
    return {};
  });

  const categories = Array.from(new Set(products.map((p) => p.categoryName))).sort();
  const suppliers = Array.from(new Set(products.map((p) => p.supplierName).filter(Boolean))).sort();
  const hasActiveFilters = Boolean(search || categoryFilter || supplierFilter);

  const filtered = products.filter((p) => {
    const q = search.toLowerCase().replace(/[-\s_]+/g, '');
    const matchText =
      !q ||
      p.name.toLowerCase().replace(/[-\s_]+/g, '').includes(q) ||
      p.sku.toLowerCase().replace(/[-\s_]+/g, '').includes(q) ||
      (p.barcode && p.barcode.toLowerCase().replace(/[-\s_]+/g, '').includes(q));
    const matchCat = !categoryFilter || p.categoryName === categoryFilter;
    const matchSup = !supplierFilter || p.supplierName === supplierFilter;
    return matchText && matchCat && matchSup;
  });

  function clearFilters() {
    setSearch('');
    setCategoryFilter('');
    setSupplierFilter('');
  }

  function toggleProduct(id: string) {
    setQuantities((prev) => {
      const next = { ...prev };
      if (next[id]) delete next[id];
      else next[id] = 1;
      return next;
    });
  }

  function changeQty(id: string, delta: number) {
    setQuantities((prev) => {
      const nextQty = (prev[id] || 0) + delta;
      const next = { ...prev };
      if (nextQty <= 0) delete next[id];
      else next[id] = nextQty;
      return next;
    });
  }

  function selectAllFiltered() {
    setQuantities((prev) => {
      const next = { ...prev };
      filtered.forEach((p) => {
        if (!next[p.id]) next[p.id] = 1;
      });
      return next;
    });
  }

  const labelsToPrint: LabelProduct[] = [];
  for (const p of products) {
    const qty = quantities[p.id] || 0;
    for (let i = 0; i < qty; i++) labelsToPrint.push(p);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Impressão de Etiquetas</h1>
          <p className="text-sm text-zinc-500">Filtre por categoria, fornecedor ou busca e selecione as cópias para imprimir.</p>
        </div>
        <Button type="button" onClick={() => window.print()} disabled={labelsToPrint.length === 0} className="gap-2">
          <Printer className="h-4 w-4" /> Imprimir Etiquetas ({labelsToPrint.length})
        </Button>
      </div>

      <Card className="print:hidden">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle className="text-base">1. Escolher Produtos e Cópias</CardTitle>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-48">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-400" />
                <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar SKU, nome..." className="pl-8" />
              </div>

              <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="h-9 rounded-md border border-zinc-200 bg-white px-3 text-xs dark:border-zinc-800 dark:bg-zinc-900">
                <option value="">Todas as Categorias</option>
                {categories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
              </select>

              <select value={supplierFilter} onChange={(e) => setSupplierFilter(e.target.value)} className="h-9 rounded-md border border-zinc-200 bg-white px-3 text-xs dark:border-zinc-800 dark:bg-zinc-900">
                <option value="">Todos os Fornecedores</option>
                {suppliers.map((sup) => <option key={sup} value={sup}>{sup}</option>)}
              </select>

              {hasActiveFilters && (
                <Button type="button" variant="outline" size="sm" onClick={clearFilters} className="gap-1.5">
                  <FilterX className="h-3.5 w-3.5" /> Limpar Filtros
                </Button>
              )}

              <Button type="button" variant="outline" size="sm" onClick={selectAllFiltered} disabled={filtered.length === 0} className="gap-1.5">
                <CheckSquare className="h-3.5 w-3.5" /> Marcar Filtrados
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => setQuantities({})} className="gap-1.5 text-red-500 hover:bg-red-500/10">
                <Eraser className="h-3.5 w-3.5" /> Limpar Seleção
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {filtered.length === 0 ? (
            <div className="rounded-lg border border-dashed border-zinc-300 py-8 text-center dark:border-zinc-800">
              <p className="text-sm font-medium text-zinc-400">Nenhum produto encontrado para essa combinação de filtros.</p>
              <p className="mt-1 text-xs text-zinc-500">Esta categoria ou fornecedor não possui itens cadastrados juntos.</p>
              {hasActiveFilters && (
                <Button type="button" variant="outline" size="sm" onClick={clearFilters} className="mt-3 gap-1.5">
                  <FilterX className="h-3.5 w-3.5" /> Limpar Filtros
                </Button>
              )}
            </div>
          ) : (
            <div className="grid max-h-64 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p) => {
                const qty = quantities[p.id] || 0;
                const selected = qty > 0;
                return (
                  <div key={p.id} className={`flex items-center justify-between rounded-lg border p-2.5 transition-colors ${selected ? 'border-emerald-500 bg-emerald-500/10' : 'border-zinc-200 dark:border-zinc-800'}`}>
                    <button type="button" onClick={() => toggleProduct(p.id)} className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left">
                      {selected ? <CheckSquare className="h-4 w-4 shrink-0 text-emerald-500" /> : <Square className="h-4 w-4 shrink-0 text-zinc-400" />}
                      <div className="min-w-0">
                        <p className="font-mono text-[11px] text-zinc-500">{p.sku} • {p.categoryName}</p>
                        <p className="truncate text-xs font-medium">{p.name}</p>
                      </div>
                    </button>
                    {selected && (
                      <div className="ml-2 flex items-center gap-1">
                        <Button type="button" variant="outline" size="icon" className="h-6 w-6" onClick={() => changeQty(p.id, -1)}><Minus className="h-3 w-3" /></Button>
                        <Badge variant="secondary" className="px-1.5 font-mono text-xs">{qty}x</Badge>
                        <Button type="button" variant="outline" size="icon" className="h-6 w-6" onClick={() => changeQty(p.id, 1)}><Plus className="h-3 w-3" /></Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <LabelsSheet labels={labelsToPrint} />
    </div>
  );
}
