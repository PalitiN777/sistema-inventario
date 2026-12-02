'use client';

import { MovementRecord } from '@/components/movements-history';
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

export function RecentMovementsCard({ movements }: { movements: MovementRecord[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Movimentações Recentes</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Hora</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Produto</TableHead>
              <TableHead>Qtd.</TableHead>
              <TableHead>Destino / Origem</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {movements.slice(0, 5).map((m) => (
              <TableRow key={m.id}>
                <TableCell className="text-xs">
                  {new Date(m.date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                </TableCell>
                <TableCell>
                  <Badge variant={m.type === 'ENTRADA' ? 'default' : m.type === 'SAIDA' ? 'destructive' : 'secondary'}>
                    {m.type}
                  </Badge>
                </TableCell>
                <TableCell className="font-medium">{m.productName}</TableCell>
                <TableCell>{m.quantity}</TableCell>
                <TableCell className="text-xs text-zinc-500">
                  {m.fromWarehouseName ?? '—'} → {m.toWarehouseName ?? '—'}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
