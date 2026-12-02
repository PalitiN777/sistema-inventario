'use client';

import { MovementType } from '@prisma/client';
import { Button, Card, CardContent, CardHeader, CardTitle, Input } from '@/components/ui/primitives';
import { CheckCircle2 } from 'lucide-react';

export function MovementFormCard({
  movType,
  setMovType,
  fromWh,
  setFromWh,
  toWh,
  setToWh,
  reason,
  setReason,
  warehouses,
  cartCount,
  loading,
  onConfirm,
}: {
  movType: MovementType;
  setMovType: (v: MovementType) => void;
  fromWh: string;
  setFromWh: (v: string) => void;
  toWh: string;
  setToWh: (v: string) => void;
  reason: string;
  setReason: (v: string) => void;
  warehouses: { id: string; name: string }[];
  cartCount: number;
  loading: boolean;
  onConfirm: () => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Configurar Operação</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="text-xs font-medium">Tipo</label>
          <select
            value={movType}
            onChange={(e) => setMovType(e.target.value as MovementType)}
            className="mt-1 h-9 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
          >
            <option value="ENTRADA">ENTRADA</option>
            <option value="SAIDA">SAÍDA</option>
            <option value="TRANSFERENCIA">TRANSFERÊNCIA</option>
          </select>
        </div>

        {(movType === 'SAIDA' || movType === 'TRANSFERENCIA') && (
          <div>
            <label className="text-xs font-medium">Origem</label>
            <select
              value={fromWh}
              onChange={(e) => setFromWh(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
            >
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>
          </div>
        )}

        {(movType === 'ENTRADA' || movType === 'TRANSFERENCIA') && (
          <div>
            <label className="text-xs font-medium">Destino</label>
            <select
              value={toWh}
              onChange={(e) => setToWh(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
            >
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="text-xs font-medium">Motivo</label>
          <Input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Ex: NF 1042"
            className="mt-1"
          />
        </div>

        <Button
          onClick={onConfirm}
          disabled={cartCount === 0 || loading}
          className="w-full gap-2"
        >
          <CheckCircle2 className="h-4 w-4" />
          {loading ? 'Salvando...' : `Confirmar (${cartCount})`}
        </Button>
      </CardContent>
    </Card>
  );
}
