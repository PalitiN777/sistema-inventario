'use client';

import { ProductItem } from '@/components/product-modal';
import { Button } from '@/components/ui/primitives';

export function DeleteProductModal({
  product,
  deleting,
  onCancel,
  onConfirm,
}: {
  product: ProductItem | null;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-lg font-bold">Confirmar Exclusão</h2>
        <p className="mt-2 text-sm text-zinc-500">
          Tem certeza que deseja excluir o produto <strong>{product.name}</strong> ({product.sku})? Esta ação não pode ser desfeita.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="outline" onClick={onCancel} disabled={deleting}>
            Cancelar
          </Button>
          <Button variant="destructive" onClick={onConfirm} disabled={deleting}>
            {deleting ? 'Excluindo...' : 'Sim, Excluir Produto'}
          </Button>
        </div>
      </div>
    </div>
  );
}
