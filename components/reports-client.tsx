'use client';

import * as XLSX from 'xlsx';
import {
  Badge,
  Button,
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
import { FileSpreadsheet } from 'lucide-react';

export interface AbcItem {
  sku: string;
  name: string;
  category: string;
  quantity: number;
  unitCost: number;
  totalValue: number;
  sharePercent: number;
  cumulativePercent: number;
  classification: 'A' | 'B' | 'C';
}

export function ReportsClient({ items }: { items: AbcItem[] }) {
  function handleExportExcel() {
    const rows = items.map((i) => ({
      SKU: i.sku,
      Produto: i.name,
      Categoria: i.category,
      'Qtd. Total': i.quantity,
      'Custo Unitário (R$)': i.unitCost,
      'Valor em Estoque (R$)': i.totalValue,
      '% Participação': `${i.sharePercent.toFixed(2)}%`,
      'Classe ABC': i.classification,
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Curva ABC');
    XLSX.writeFile(workbook, 'relatorio-curva-abc-estoque.xlsx');
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Relatórios e Curva ABC</h1>
          <p className="text-sm text-zinc-500">
            Classificação por representatividade financeira em estoque e exportação para Excel.
          </p>
        </div>
        <Button onClick={handleExportExcel} className="gap-2">
          <FileSpreadsheet className="h-4 w-4" />
          Exportar Excel (.xlsx)
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Classificação Curva ABC</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Classe</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Produto</TableHead>
                <TableHead>Qtd.</TableHead>
                <TableHead>Valor Total</TableHead>
                <TableHead>% Acumulado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.sku}>
                  <TableCell>
                    <Badge
                      variant={
                        item.classification === 'A'
                          ? 'default'
                          : item.classification === 'B'
                          ? 'secondary'
                          : 'outline'
                      }
                    >
                      Classe {item.classification}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono text-xs">{item.sku}</TableCell>
                  <TableCell className="font-medium">{item.name}</TableCell>
                  <TableCell>{item.quantity}</TableCell>
                  <TableCell>
                    {item.totalValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </TableCell>
                  <TableCell className="text-xs text-zinc-500">
                    {item.cumulativePercent.toFixed(1)}%
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
