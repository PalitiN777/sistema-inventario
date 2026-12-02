'use client';

import { ProductItem } from '@/components/product-modal';
import {
  Badge,
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/primitives';
import { History, X } from 'lucide-react';

export interface ProductMovementEntry {
  id: string;
  date: string;
  type: string;
  quantity: number;
  reason: string | null;
  fromWarehouse: string | null;
  toWarehouse: string | null;
  userName: string;
}

export function ProductKardexModal({
  product,
  onClose,
}: {
  product: (ProductItem & { movements?: ProductMovementEntry[] }) | null;
  onClose: () => void;
}) {
  if (!product) return null;

  const list = product.movements || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-2xl rounded-xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <History className="h-5 w-5 text-blue-500" />
            <div>
              <h2 className="text-lg font-bold">Extrato de Movimentações (Kárdex)</h2>
              <p className="text-xs text-zinc-500">
                {product.sku} — {product.name} • Saldo atual: <strong>{product.totalStock} {product.unit}</strong>
              </p>
            </div>
          </div>
          <Button type="button" variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="mt-4 max-h-80 overflow-y-auto">
          {list.length === 0 ? (
            <p className="py-10 text-center text-sm text-zinc-500">
              Nenhuma movimentação registrada para este produto até o momento.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Operação</TableHead>
                  <TableHead>Qtd.</TableHead>
                  <TableHead>Origem / Destino</TableHead>
                  <TableHead>Responsável</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell className="text-xs text-zinc-500">
                      {new Date(m.date).toLocaleString('pt-BR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          m.type === 'ENTRADA'
                            ? 'default'
                            : m.type === 'SAIDA'
                            ? 'destructive'
                            : 'secondary'
                        }
                      >
                        {m.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-semibold">
                      {m.quantity} {product.unit}
                    </TableCell>
                    <TableCell className="text-xs text-zinc-500">
                      <div>{m.fromWarehouse ?? '—'} → {m.toWarehouse ?? '—'}</div>
                      {m.reason && <div className="text-[11px] text-zinc-400">{m.reason}</div>}
                    </TableCell>
                    <TableCell className="text-xs">{m.userName}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>

        <div className="mt-5 flex justify-end">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Fechar
          </Button>
        </div>
      </div>
    </div>
  );
}
