'use client';

import { createWarehouse } from '@/actions/catalog';
import { Button, Input } from '@/components/ui/primitives';
import { X } from 'lucide-react';

export function NewWarehouseModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
          <h2 className="text-lg font-bold">Novo Depósito / Loja</h2>
          <Button type="button" variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <form
          action={async (fd) => {
            await createWarehouse(fd);
            onClose();
          }}
          className="mt-4 space-y-4"
        >
          <div>
            <label className="text-xs font-medium">Nome do Depósito / Loja *</label>
            <Input
              name="name"
              placeholder="Ex: Depósito Sul, Filial Centro..."
              required
              autoFocus
              className="mt-1"
            />
          </div>

          <div>
            <label className="text-xs font-medium">Endereço ou Setor *</label>
            <Input
              name="location"
              placeholder="Ex: Rua das Flores, 120 - Galpão B"
              required
              className="mt-1"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">Salvar Depósito</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
