'use client';

import { MovementType } from '@prisma/client';
import { Button, Card, CardContent, CardHeader, CardTitle, Input } from '@/components/ui/primitives';
import { ArrowRight, ArrowRightLeft, PackageMinus, PackagePlus } from 'lucide-react';

export function OperationSetupCard({
  movType,
  setMovType,
  fromWh,
  setFromWh,
  toWh,
  setToWh,
  reason,
  setReason,
  warehouses,
  onStart,
  isReplenishment = false,
}: {
  movType: MovementType | '';
  setMovType: (v: MovementType) => void;
  fromWh: string;
  setFromWh: (v: string) => void;
  toWh: string;
  setToWh: (v: string) => void;
  reason: string;
  setReason: (v: string) => void;
  warehouses: { id: string; name: string }[];
  onStart: () => void;
  isReplenishment?: boolean;
}) {
  const needsFrom = movType === 'SAIDA' || movType === 'TRANSFERENCIA';
  const needsTo = movType === 'ENTRADA' || movType === 'TRANSFERENCIA';
  const sameWarehouse = movType === 'TRANSFERENCIA' && fromWh !== '' && fromWh === toWh;
  const isReady =
    Boolean(movType) &&
    (!needsFrom || Boolean(fromWh)) &&
    (!needsTo || Boolean(toWh)) &&
    !sameWarehouse;

  return (
    <Card className="mx-auto max-w-xl">
      <CardHeader>
        <CardTitle className="text-lg">1. Qual operação você deseja realizar?</CardTitle>
        <p className="text-xs text-zinc-500">
          {isReplenishment
            ? 'Para reposição, selecione Entrada ou Transferência e escolha a loja.'
            : 'Selecione obrigatoriamente o tipo de movimentação e a loja antes de continuar.'}
        </p>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className={`grid gap-2 ${isReplenishment ? 'grid-cols-2' : 'grid-cols-3'}`}>
          <button
            type="button"
            onClick={() => setMovType('ENTRADA')}
            className={`flex flex-col items-center gap-1.5 rounded-lg border p-3 text-xs font-semibold transition-all cursor-pointer ${
              movType === 'ENTRADA'
                ? 'border-emerald-500 bg-emerald-500/15 text-emerald-500'
                : 'border-zinc-200 hover:bg-zinc-100 dark:border-zinc-800 dark:hover:bg-zinc-800'
            }`}
          >
            <PackagePlus className="h-5 w-5" />
            ENTRADA
          </button>

          {!isReplenishment && (
            <button
              type="button"
              onClick={() => setMovType('SAIDA')}
              className={`flex flex-col items-center gap-1.5 rounded-lg border p-3 text-xs font-semibold transition-all cursor-pointer ${
                movType === 'SAIDA'
                  ? 'border-red-500 bg-red-500/15 text-red-500'
                  : 'border-zinc-200 hover:bg-zinc-100 dark:border-zinc-800 dark:hover:bg-zinc-800'
              }`}
            >
              <PackageMinus className="h-5 w-5" />
              SAÍDA
            </button>
          )}

          <button
            type="button"
            onClick={() => setMovType('TRANSFERENCIA')}
            className={`flex flex-col items-center gap-1.5 rounded-lg border p-3 text-xs font-semibold transition-all cursor-pointer ${
              movType === 'TRANSFERENCIA'
                ? 'border-blue-500 bg-blue-500/15 text-blue-500'
                : 'border-zinc-200 hover:bg-zinc-100 dark:border-zinc-800 dark:hover:bg-zinc-800'
            }`}
          >
            <ArrowRightLeft className="h-5 w-5" />
            TRANSFERÊNCIA
          </button>
        </div>

        {needsFrom && (
          <div>
            <label className="text-xs font-medium">
              {movType === 'SAIDA' ? 'Loja / Depósito de Saída *' : 'Loja / Depósito de Origem *'}
            </label>
            <select
              value={fromWh}
              onChange={(e) => setFromWh(e.target.value)}
              className="mt-1 h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
            >
              <option value="">Selecione a loja / depósito...</option>
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {needsTo && (
          <div>
            <label className="text-xs font-medium">Loja / Depósito de Destino *</label>
            <select
              value={toWh}
              onChange={(e) => setToWh(e.target.value)}
              className="mt-1 h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
            >
              <option value="">Selecione a loja / depósito...</option>
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {movType && (
          <div>
            <label className="text-xs font-medium">Observação / Motivo (Opcional)</label>
            <Input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ex: NF 1042, Reposição Loja Centro, Venda Balcão..."
              className="mt-1"
            />
          </div>
        )}

        {sameWarehouse && (
          <p className="text-xs text-red-500">
            A loja de origem e destino devem ser diferentes na transferência.
          </p>
        )}

        <Button
          type="button"
          onClick={onStart}
          disabled={!isReady}
          className="w-full gap-2"
        >
          Continuar para Selecionar Itens <ArrowRight className="h-4 w-4" />
        </Button>
      </CardContent>
    </Card>
  );
}
