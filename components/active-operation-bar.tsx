'use client';

import { MovementType } from '@prisma/client';
import { Badge, Button } from '@/components/ui/primitives';
import { CheckCircle2, Settings2 } from 'lucide-react';

export function ActiveOperationBar({
  movType,
  fromName,
  toName,
  reason,
  cartCount,
  loading,
  onChangeSetup,
  onConfirm,
}: {
  movType: MovementType | '';
  fromName: string;
  toName: string;
  reason: string;
  cartCount: number;
  loading: boolean;
  onChangeSetup: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Badge variant={movType === 'ENTRADA' ? 'default' : movType === 'SAIDA' ? 'destructive' : 'secondary'}>
          {movType}
        </Badge>
        <span className="font-medium">
          {movType === 'ENTRADA' && `Destino: ${toName}`}
          {movType === 'SAIDA' && `Origem: ${fromName}`}
          {movType === 'TRANSFERENCIA' && `${fromName} → ${toName}`}
        </span>
        {reason && <span className="text-xs text-zinc-500">({reason})</span>}
      </div>

      <div className="flex items-center gap-2">
        <Button type="button" variant="outline" size="sm" onClick={onChangeSetup} className="gap-1.5">
          <Settings2 className="h-3.5 w-3.5" /> Alterar Operação / Loja
        </Button>
        <Button type="button" size="sm" onClick={onConfirm} disabled={cartCount === 0 || loading} className="gap-1.5">
          <CheckCircle2 className="h-4 w-4" />
          {loading ? 'Salvando...' : `Finalizar (${cartCount})`}
        </Button>
      </div>
    </div>
  );
}
