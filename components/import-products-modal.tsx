'use client';

import * as React from 'react';
import * as XLSX from 'xlsx';
import { useRouter } from 'next/navigation';
import { importProductsBatch, ImportRowInput } from '@/actions/import-products';
import { Button } from '@/components/ui/primitives';
import { Download, FileSpreadsheet, Upload, X } from 'lucide-react';

export function ImportProductsModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [rows, setRows] = React.useState<ImportRowInput[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [msg, setMsg] = React.useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  if (!open) return null;

  function downloadTemplate() {
    const sample = [
      {
        SKU: 'PRD-9001',
        EAN: '7891000900101',
        Nome: 'Teclado Mecânico RGB',
        Categoria: 'Periféricos',
        Fornecedor: 'Distribuidora Tech Sul',
        Unidade: 'UN',
        Custo: 120.5,
        Venda: 249.9,
        EstoqueMinimo: 5,
      },
      {
        SKU: 'PRD-9002',
        EAN: '7891000900200',
        Nome: 'Caixa Papelão 30x20',
        Categoria: 'Embalagens',
        Fornecedor: 'PackBrasil Ltda',
        Unidade: 'CX',
        Custo: 18.0,
        Venda: 35.0,
        EstoqueMinimo: 10,
      },
    ];
    const ws = XLSX.utils.json_to_sheet(sample);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Modelo_Produtos');
    XLSX.writeFile(wb, 'modelo-importacao-produtos.xlsx');
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setMsg(null);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = new Uint8Array(evt.target?.result as ArrayBuffer);
        const wb = XLSX.read(data, { type: 'array' });
        const sheet = wb.Sheets[wb.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet);

        const parsed: ImportRowInput[] = json
          .map((r) => ({
            sku: String(r.SKU || r.sku || '').trim(),
            barcode: String(r.EAN || r.CodigoBarras || r.barcode || '').trim(),
            name: String(r.Nome || r.Produto || r.name || '').trim(),
            category: String(r.Categoria || r.category || 'Geral').trim(),
            supplier: String(r.Fornecedor || r.supplier || 'Fornecedor Padrão').trim(),
            unit: String(r.Unidade || r.unit || 'UN').trim(),
            costPrice: Number(r.Custo || r.costPrice || 0),
            salePrice: Number(r.Venda || r.salePrice || 0),
            minStock: Number(r.EstoqueMinimo || r.minStock || 5),
          }))
          .filter((item) => item.name.length > 0);

        setRows(parsed);
        if (parsed.length === 0) {
          setMsg({ type: 'err', text: 'Nenhuma linha válida encontrada. Use a planilha modelo.' });
        }
      } catch {
        setMsg({ type: 'err', text: 'Não foi possível ler o arquivo Excel selecionado.' });
      }
    };
    reader.readAsArrayBuffer(file);
  }

  async function handleConfirmImport() {
    if (rows.length === 0) return;
    setLoading(true);
    setMsg(null);

    const res = await importProductsBatch(rows);
    setLoading(false);

    if (!res.ok) {
      setMsg({ type: 'err', text: res.error });
      return;
    }

    setRows([]);
    router.refresh();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-xl rounded-xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-emerald-500" />
            <h2 className="text-lg font-bold">Importar Produtos via Excel (.xlsx)</h2>
          </div>
          <Button type="button" variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-800/50">
            <span className="text-xs text-zinc-500">
              Baixe a planilha padrão com as colunas corretas:
            </span>
            <Button type="button" variant="outline" size="sm" onClick={downloadTemplate} className="gap-1.5 text-xs">
              <Download className="h-3.5 w-3.5" /> Baixar Planilha Modelo
            </Button>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium">Selecione o arquivo .xlsx ou .csv</label>
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileChange}
              className="w-full cursor-pointer rounded-lg border border-zinc-200 p-2 text-xs dark:border-zinc-800"
            />
          </div>

          {msg && (
            <div className={`rounded-md p-3 text-xs ${msg.type === 'ok' ? 'bg-emerald-500/15 text-emerald-500' : 'bg-red-500/15 text-red-500'}`}>
              {msg.text}
            </div>
          )}

          {rows.length > 0 && (
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-400">
              <strong>{rows.length} produto(s)</strong> prontos para importação (SKUs já existentes serão atualizados e categorias/fornecedores novos serão criados automaticamente).
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancelar
            </Button>
            <Button type="button" onClick={handleConfirmImport} disabled={rows.length === 0 || loading} className="gap-1.5">
              <Upload className="h-4 w-4" />
              {loading ? 'Importando...' : `Importar (${rows.length})`}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
