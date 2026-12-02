'use client';

import * as React from 'react';
import { MovementType } from '@prisma/client';
import {
  Badge,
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

export interface MovementRecord {
  id: string;
  date: string;
  type: MovementType;
  quantity: number;
  unitCost: number;
  reason: string | null;
  productName: string;
  productSku: string;
  fromWarehouseName: string | null;
  toWarehouseName: string | null;
  userName: string;
}

export function MovementsHistory({ movements }: { movements: MovementRecord[] }) {
  const [filterType, setFilterType] = React.useState('');
  const [filterSearch, setFilterSearch] = React.useState('');

  const filtered = movements.filter((m) => {
    const matchType = !filterType || m.type === filterType;
    const matchText =
      !filterSearch ||
      m.productName.toLowerCase().includes(filterSearch.toLowerCase()) ||
      m.productSku.toLowerCase().includes(filterSearch.toLowerCase());
    return matchType && matchText;
  });

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
        <CardTitle className="text-base">Histórico Completo de Movimentações</CardTitle>
        <div className="flex gap-2">
          <Input
            placeholder="Filtrar produto ou SKU..."
            value={filterSearch}
            onChange={(e) => setFilterSearch(e.target.value)}
            className="w-56"
          />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="h-9 rounded-md border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
          >
            <option value="">Todos os tipos</option>
            <option value="ENTRADA">ENTRADA</option>
            <option value="SAIDA">SAÍDA</option>
            <option value="TRANSFERENCIA">TRANSFERÊNCIA</option>
            <option value="AJUSTE">AJUSTE</option>
          </select>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Data/Hora</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Produto</TableHead>
              <TableHead>Qtd.</TableHead>
              <TableHead>Origem → Destino</TableHead>
              <TableHead>Motivo</TableHead>
              <TableHead>Usuário</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((m) => (
              <TableRow key={m.id}>
                <TableCell className="text-xs">
                  {new Date(m.date).toLocaleString('pt-BR')}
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
                <TableCell>
                  <span className="font-mono text-xs text-zinc-500">{m.productSku}</span> —{' '}
                  <span className="font-medium">{m.productName}</span>
                </TableCell>
                <TableCell className="font-semibold">{m.quantity}</TableCell>
                <TableCell className="text-xs text-zinc-500">
                  {m.fromWarehouseName ?? '—'} → {m.toWarehouseName ?? '—'}
                </TableCell>
                <TableCell className="text-xs text-zinc-500">{m.reason || '—'}</TableCell>
                <TableCell className="text-xs">{m.userName}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
