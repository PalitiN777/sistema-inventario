'use client';

import { Button } from '@/components/ui/primitives';

export function ClearCartModal({
  open,
  count,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  count: number;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-lg font-bold">Limpar Itens Selecionados</h2>
        <p className="mt-2 text-sm text-zinc-500">
          Tem certeza que deseja remover todos os <strong>{count}</strong> item(ns) desta lista?
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
          <Button variant="destructive" onClick={onConfirm}>
            Sim, Limpar Tudo
          </Button>
        </div>
      </div>
    </div>
  );
}
