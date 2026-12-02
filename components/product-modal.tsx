'use client';

import * as React from 'react';
import { saveProduct } from '@/actions/catalog';
import { BarcodeSvg } from '@/components/barcode-svg';
import { Button, Input } from '@/components/ui/primitives';
import { Info, X } from 'lucide-react';

export interface ProductItem {
  id: string;
  sku: string;
  barcode: string | null;
  name: string;
  description: string | null;
  image: string | null;
  unit: string;
  costPrice: number;
  salePrice: number;
  minStock: number;
  totalStock: number;
  categoryId: string;
  categoryName: string;
  supplierId: string | null;
  hasExpiringBatch?: boolean;
  movements?: any[];
}


const UNIT_OPTIONS = [
  { value: 'UN', label: 'UN - Unidade' },
  { value: 'CX', label: 'CX - Caixa' },
  { value: 'PCT', label: 'PCT - Pacote' },
  { value: 'KG', label: 'KG - Quilograma' },
  { value: 'G', label: 'G - Grama' },
  { value: 'L', label: 'L - Litro' },
  { value: 'ML', label: 'ML - Mililitro' },
  { value: 'M', label: 'M - Metro' },
  { value: 'PAR', label: 'PAR - Par' },
];

export function ProductModal({
  open,
  onClose,
  editing,
  categories,
  suppliers,
}: {
  open: boolean;
  onClose: () => void;
  editing: ProductItem | null;
  categories: { id: string; name: string }[];
  suppliers: { id: string; name: string }[];
}) {
  const [sku, setSku] = React.useState('');
  const [barcode, setBarcode] = React.useState('');

  React.useEffect(() => {
    if (editing) {
      setSku(editing.sku);
      setBarcode(editing.barcode || '');
    } else {
      setSku(`PRD-${Math.floor(1000 + Math.random() * 9000)}`);
      setBarcode(`789${Math.floor(1000000000 + Math.random() * 9000000000)}`);
    }
  }, [editing, open]);

  if (!open) return null;

  const isLockedSupplier = !editing && suppliers.length === 1;
  const lockedSupplier = suppliers.at(0);
  const isLockedCategory = !editing && categories.length === 1;
  const lockedCategory = categories.at(0);
  const showSelectGrid = !isLockedCategory || !isLockedSupplier;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
          <h2 className="text-lg font-bold">{editing ? 'Editar Produto' : 'Novo Produto'}</h2>
          <Button type="button" variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <form
          action={async (fd) => {
            await saveProduct(fd);
            onClose();
          }}
          className="mt-4 space-y-3"
        >
          {editing && <input type="hidden" name="id" value={editing.id} />}

          {isLockedSupplier && lockedSupplier && (
            <>
              <input type="hidden" name="supplierId" value={lockedSupplier.id} />
              <div className="flex items-start gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-400">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Ao salvar, este produto será cadastrado e vinculado exclusivamente ao fornecedor{' '}
                  <strong>{lockedSupplier.name}</strong>.
                </span>
              </div>
            </>
          )}

          {isLockedCategory && lockedCategory && (
            <>
              <input type="hidden" name="categoryId" value={lockedCategory.id} />
              <div className="flex items-start gap-2.5 rounded-lg border border-blue-500/30 bg-blue-500/10 p-3 text-xs text-blue-400">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Ao salvar, este produto será cadastrado e vinculado exclusivamente à categoria{' '}
                  <strong>{lockedCategory.name}</strong>.
                </span>
              </div>
            </>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium">SKU *</label>
              <Input name="sku" value={sku} onChange={(e) => setSku(e.target.value)} required />
            </div>
            <div>
              <label className="text-xs font-medium">Código de Barras (EAN)</label>
              <Input name="barcode" value={barcode} onChange={(e) => setBarcode(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium">Nome do Produto *</label>
            <Input name="name" defaultValue={editing?.name} required />
          </div>

          {showSelectGrid && (
            <div className={`grid gap-3 ${!isLockedCategory && !isLockedSupplier ? 'grid-cols-2' : 'grid-cols-1'}`}>
              {!isLockedCategory && (
                <div>
                  <label className="text-xs font-medium">Categoria *</label>
                  <select
                    name="categoryId"
                    defaultValue={editing?.categoryId || categories.at(0)?.id || ''}
                    required
                    className="h-9 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {!isLockedSupplier && (
                <div>
                  <label className="text-xs font-medium">Fornecedor *</label>
                  <select
                    name="supplierId"
                    defaultValue={editing?.supplierId || ''}
                    required
                    className="h-9 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
                  >
                    <option value="">Selecione um fornecedor...</option>
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-4 gap-3">
            <div>
              <label className="text-xs font-medium">Unidade *</label>
              <select
                name="unit"
                defaultValue={editing?.unit || 'UN'}
                required
                className="h-9 w-full rounded-md border border-zinc-200 bg-white px-2 text-sm dark:border-zinc-800 dark:bg-zinc-900"
              >
                {UNIT_OPTIONS.map((u) => (
                  <option key={u.value} value={u.value}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium">Custo (R$) *</label>
              <Input name="costPrice" type="number" step="0.01" defaultValue={editing?.costPrice || 0} required />
            </div>
            <div>
              <label className="text-xs font-medium">Venda (R$) *</label>
              <Input name="salePrice" type="number" step="0.01" defaultValue={editing?.salePrice || 0} required />
            </div>
            <div>
              <label className="text-xs font-medium">Est. Mínimo *</label>
              <Input name="minStock" type="number" defaultValue={editing?.minStock || 5} required />
            </div>
          </div>

          <div className="rounded-md border border-zinc-200 p-3 dark:border-zinc-800">
            <p className="mb-1 text-xs text-zinc-500">Prévia do Código de Barras:</p>
            <BarcodeSvg value={barcode || sku} />
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">Salvar Produto</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
