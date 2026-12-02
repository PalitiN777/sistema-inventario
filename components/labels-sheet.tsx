'use client';

import { BarcodeSvg } from '@/components/barcode-svg';
import { LabelProduct } from '@/components/labels-client';

export function LabelsSheet({ labels }: { labels: LabelProduct[] }) {
  if (labels.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-300 p-12 text-center text-sm text-zinc-500 dark:border-zinc-800 print:hidden">
        Nenhum produto selecionado. Marque um ou mais itens acima para visualizar as etiquetas.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 print:grid-cols-4 print:gap-2">
      {labels.map((p, idx) => (
        <div
          key={`${p.id}-${idx}`}
          className="flex flex-col items-center justify-center rounded-xl border border-zinc-200 bg-white p-4 text-center text-zinc-900 shadow-sm print:rounded-none print:border-zinc-400 print:p-2 print:shadow-none"
        >
          <p className="line-clamp-1 text-xs font-semibold">{p.name}</p>
          <p className="my-0.5 text-sm font-bold">
            {p.salePrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </p>
          <BarcodeSvg value={p.barcode || p.sku} />
        </div>
      ))}
    </div>
  );
}
