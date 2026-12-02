'use client';

import Link from 'next/link';
import { BarcodeSvg } from '@/components/barcode-svg';
import { ProductItem } from '@/components/product-modal';
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from '@/components/ui/primitives';
import { History, Printer, Trash2 } from 'lucide-react';

export function ProductsCardsGrid({
  products,
  onKardex,
  onEdit,
  onDelete,
}: {
  products: ProductItem[];
  onKardex: (p: ProductItem) => void;
  onEdit: (p: ProductItem) => void;
  onDelete: (p: ProductItem) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((p) => (
        <Card key={p.id}>
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono text-xs text-zinc-500">{p.sku}</p>
                <CardTitle className="text-base">{p.name}</CardTitle>
              </div>
              {p.totalStock <= 0 ? (
                <Badge variant="destructive">Zerado ({p.totalStock})</Badge>
              ) : p.totalStock <= p.minStock ? (
                <Badge className="bg-amber-500 text-white">Baixo ({p.totalStock})</Badge>
              ) : (
                <Badge variant="default">Normal ({p.totalStock})</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs text-zinc-500">{p.categoryName}</p>
            <div className="flex items-center justify-between">
              <span className="text-lg font-bold">
                {p.salePrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </span>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" title="Extrato (Kárdex)" onClick={() => onKardex(p)}>
                  <History className="h-4 w-4 text-blue-500" />
                </Button>
                <Link href={`/etiquetas?productId=${p.id}`} title="Imprimir etiqueta">
                  <Button variant="ghost" size="icon"><Printer className="h-4 w-4 text-emerald-500" /></Button>
                </Link>
                <Button variant="outline" size="sm" onClick={() => onEdit(p)}>Editar</Button>
                <Button variant="ghost" size="icon" onClick={() => onDelete(p)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
              </div>
            </div>
            <BarcodeSvg value={p.barcode || p.sku} />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
