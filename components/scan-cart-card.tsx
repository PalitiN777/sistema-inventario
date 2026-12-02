'use client';

import * as React from 'react';
import { MovementType } from '@prisma/client';
import { PickerProduct } from '@/components/product-picker';
import {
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
import { Eraser, Minus, Plus, Trash2 } from 'lucide-react';

export interface CartItem {
  product: PickerProduct;
  quantity: number;
  batchCode?: string;
  expirationDate?: string;
}

export function ScanCartCard({
  cart,
  movType,
  scanInput,
  setScanInput,
  onScan,
  onUpdateQty,
  onUpdateBatch,
  onRemoveItem,
  onOpenClear,
  feedback,
}: {
  cart: CartItem[];
  movType: MovementType | '';
  scanInput: string;
  setScanInput: (v: string) => void;
  onScan: (e: React.FormEvent) => void;
  onUpdateQty: (id: string, qty: number) => void;
  onUpdateBatch: (id: string, field: 'batchCode' | 'expirationDate', val: string) => void;
  onRemoveItem: (id: string) => void;
  onOpenClear: () => void;
  feedback: { type: 'ok' | 'err'; msg: string } | null;
}) {
  const isEntry = movType === 'ENTRADA';

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-base">Itens Selecionados ({cart.length})</CardTitle>
        {cart.length > 0 && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onOpenClear}
            className="gap-1.5 border-red-500/30 text-red-500 hover:bg-red-500/10"
          >
            <Eraser className="h-3.5 w-3.5" /> Limpar
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={onScan} className="flex gap-2">
          <Input
            autoFocus
            value={scanInput}
            onChange={(e) => setScanInput(e.target.value)}
            placeholder="Bipe EAN ou digite SKU/ID e aperte Enter..."
          />
          <Button type="submit">
            <Plus className="h-4 w-4" />
          </Button>
        </form>

        {feedback && (
          <div className={`rounded-md p-3 text-sm ${feedback.type === 'ok' ? 'bg-emerald-500/15 text-emerald-600' : 'bg-red-500/15 text-red-600'}`}>
            {feedback.msg}
          </div>
        )}

        <div className="max-h-80 overflow-y-auto pr-1">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Produto {isEntry && '/ Lote e Validade'}</TableHead>
                <TableHead className="text-right">Qtd. e Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cart.map((item) => (
                <TableRow key={item.product.id}>
                  <TableCell>
                    <p className="font-mono text-[11px] text-zinc-500">{item.product.sku}</p>
                    <p className="text-xs font-medium">{item.product.name}</p>
                    {isEntry && (
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        <Input
                          placeholder="Lote (opcional)"
                          value={item.batchCode || ''}
                          onChange={(e) => onUpdateBatch(item.product.id, 'batchCode', e.target.value)}
                          className="h-7 !w-28 px-2 text-[11px]"
                        />
                        <Input
                          type="date"
                          title="Data de validade"
                          value={item.expirationDate || ''}
                          onChange={(e) => onUpdateBatch(item.product.id, 'expirationDate', e.target.value)}
                          className="h-7 !w-32 px-2 text-[11px]"
                        />
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <Button type="button" variant="outline" size="icon" className="h-7 w-7 shrink-0" onClick={() => onUpdateQty(item.product.id, item.quantity - 1)}>
                        <Minus className="h-3 w-3" />
                      </Button>
                      <Input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) => onUpdateQty(item.product.id, Number(e.target.value))}
                        className="h-7 !w-11 !px-0 text-center text-xs [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                      />
                      <Button type="button" variant="outline" size="icon" className="h-7 w-7 shrink-0" onClick={() => onUpdateQty(item.product.id, item.quantity + 1)}>
                        <Plus className="h-3 w-3" />
                      </Button>
                      <Button type="button" variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={() => onRemoveItem(item.product.id)}>
                        <Trash2 className="h-3.5 w-3.5 text-red-500" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
