'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { deleteProduct } from '@/actions/catalog';
import { BarcodeSvg } from '@/components/barcode-svg';
import { ProductModal, ProductItem } from '@/components/product-modal';
import { DeleteProductModal } from '@/components/delete-product-modal';
import { ProductKardexModal } from '@/components/product-kardex-modal';
import { ProductsCardsGrid } from '@/components/products-cards-grid';
import { ImportProductsModal } from '@/components/import-products-modal';
import {
  Badge,
  Button,
  Card,
  CardContent,
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/primitives';
import { CalendarClock, FileSpreadsheet, History, LayoutGrid, List, Pencil, Plus, Printer, Search, Trash2, X } from 'lucide-react';

function normalize(text: string) {
  return text.toLowerCase().replace(/[-\s_]+/g, '');
}

export function ProductsClient({
  products,
  categories,
  suppliers,
  initialFilter,
}: {
  products: ProductItem[];
  categories: { id: string; name: string }[];
  suppliers: { id: string; name: string }[];
  initialFilter?: string;
}) {
  const router = useRouter();
  const [view, setView] = React.useState<'table' | 'cards'>('table');
  const [search, setSearch] = React.useState('');
  const [catFilter, setCatFilter] = React.useState('');
  const [onlyExpiring, setOnlyExpiring] = React.useState(initialFilter === 'expiring');
  const [modalOpen, setModalOpen] = React.useState(false);
  const [importOpen, setImportOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<ProductItem | null>(null);
  const [kardexProduct, setKardexProduct] = React.useState<ProductItem | null>(null);
  const [confirmDelete, setConfirmDelete] = React.useState<ProductItem | null>(null);
  const [deleting, setDeleting] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState('');

  React.useEffect(() => {
    setOnlyExpiring(initialFilter === 'expiring');
  }, [initialFilter]);

  function clearExpiringFilter() {
    setOnlyExpiring(false);
    router.replace('/produtos');
  }

  const qNorm = normalize(search);
  const filtered = products.filter((p) => {
    const matchesText =
      !qNorm ||
      normalize(p.name).includes(qNorm) ||
      normalize(p.sku).includes(qNorm) ||
      (p.barcode && normalize(p.barcode).includes(qNorm));
    const matchesCat = !catFilter || p.categoryId === catFilter;
    const matchesExpiring = !onlyExpiring || Boolean(p.hasExpiringBatch);
    return matchesText && matchesCat && matchesExpiring;
  });

  async function handleConfirmDelete() {
    if (!confirmDelete) return;
    setDeleting(true);
    setErrorMsg('');
    const res = await deleteProduct(confirmDelete.id);
    if (!res.ok) setErrorMsg(res.error);
    else router.refresh();
    setDeleting(false);
    setConfirmDelete(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Catálogo de Produtos</h1>
          <p className="text-sm text-zinc-500">Gerencie SKUs, códigos de barras, preços e níveis de estoque.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={() => setImportOpen(true)} className="gap-2">
            <FileSpreadsheet className="h-4 w-4 text-emerald-500" /> Importar Excel
          </Button>
          <Button onClick={() => { setEditing(null); setModalOpen(true); }} className="gap-2">
            <Plus className="h-4 w-4" /> Novo Produto
          </Button>
        </div>
      </div>

      {onlyExpiring && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
          <div className="flex items-center gap-2 font-medium">
            <CalendarClock className="h-4 w-4 shrink-0" />
            <span>Exibindo apenas produtos com lotes vencidos ou vencendo nos próximos 30 dias ({filtered.length}).</span>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={clearExpiringFilter} className="h-7 gap-1 text-xs">
            <X className="h-3.5 w-3.5" /> Remover filtro e mostrar todos
          </Button>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-md border border-red-500/30 bg-red-500/15 p-3 text-sm font-medium text-red-500">
          {errorMsg}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-400" />
            <Input placeholder="Buscar nome, SKU ou EAN..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-8" />
          </div>
          <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="h-9 rounded-md border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900">
            <option value="">Todas as categorias</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-1 rounded-md border border-zinc-200 p-1 dark:border-zinc-800">
          <Button variant={view === 'table' ? 'default' : 'ghost'} size="sm" onClick={() => setView('table')}><List className="h-4 w-4" /></Button>
          <Button variant={view === 'cards' ? 'default' : 'ghost'} size="sm" onClick={() => setView('cards')}><LayoutGrid className="h-4 w-4" /></Button>
        </div>
      </div>

      {view === 'table' ? (
        <Card>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>SKU</TableHead>
                  <TableHead>Produto</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead>Código de Barras</TableHead>
                  <TableHead>Venda</TableHead>
                  <TableHead>Estoque</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-mono text-xs">{p.sku}</TableCell>
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell className="text-xs text-zinc-500">{p.categoryName}</TableCell>
                    <TableCell><BarcodeSvg value={p.barcode || p.sku} /></TableCell>
                    <TableCell>{p.salePrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</TableCell>
                    <TableCell>
                      {p.totalStock <= 0 ? (
                        <Badge variant="destructive">Zerado ({p.totalStock})</Badge>
                      ) : p.totalStock <= p.minStock ? (
                        <Badge className="bg-amber-500 text-white">Baixo ({p.totalStock})</Badge>
                      ) : (
                        <Badge variant="default">Normal ({p.totalStock})</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" title="Extrato de movimentações (Kárdex)" onClick={() => setKardexProduct(p)}>
                          <History className="h-4 w-4 text-blue-500" />
                        </Button>
                        <Link href={`/etiquetas?productId=${p.id}`} title="Imprimir etiqueta deste produto">
                          <Button variant="ghost" size="icon"><Printer className="h-4 w-4 text-emerald-500" /></Button>
                        </Link>
                        <Button variant="ghost" size="icon" title="Editar produto" onClick={() => { setEditing(p); setModalOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" title="Excluir produto" onClick={() => setConfirmDelete(p)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <ProductsCardsGrid
          products={filtered}
          onKardex={(p) => setKardexProduct(p)}
          onEdit={(p) => { setEditing(p); setModalOpen(true); }}
          onDelete={(p) => setConfirmDelete(p)}
        />
      )}

      <ProductModal open={modalOpen} onClose={() => setModalOpen(false)} editing={editing} categories={categories} suppliers={suppliers} />
      <ImportProductsModal open={importOpen} onClose={() => setImportOpen(false)} />
      <ProductKardexModal product={kardexProduct} onClose={() => setKardexProduct(null)} />
      <DeleteProductModal product={confirmDelete} deleting={deleting} onCancel={() => setConfirmDelete(null)} onConfirm={handleConfirmDelete} />
    </div>
  );
}
