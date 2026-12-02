'use client';

import * as React from 'react';
import { deleteWarehouse } from '@/actions/catalog';
import { NewWarehouseModal } from '@/components/new-warehouse-modal';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/primitives';
import { ArrowLeft, ArrowUpRight, Plus, Search, Trash2, Warehouse } from 'lucide-react';

export interface WarehouseStockItem {
  id: string;
  quantity: number;
  productSku: string;
  productName: string;
  productUnit: string;
}

export interface WarehouseItem {
  id: string;
  name: string;
  location: string | null;
  stocks: WarehouseStockItem[];
}

export function WarehousesClient({
  warehouses,
  error,
}: {
  warehouses: WarehouseItem[];
  error?: string;
}) {
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [search, setSearch] = React.useState('');
  const [modalOpen, setModalOpen] = React.useState(false);

  const selectedWarehouse = warehouses.find((w) => w.id === selectedId) || null;
  const filteredStocks =
    selectedWarehouse?.stocks.filter(
      (s) =>
        s.productName.toLowerCase().includes(search.toLowerCase()) ||
        s.productSku.toLowerCase().includes(search.toLowerCase())
    ) || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Depósitos e Locais de Estoque</h1>
          <p className="text-sm text-zinc-500">
            {selectedWarehouse
              ? `Visualizando estoque detalhado de ${selectedWarehouse.name}.`
              : 'Selecione uma loja ou depósito abaixo para ver seus produtos em estoque.'}
          </p>
        </div>

        {!selectedWarehouse && (
          <Button type="button" onClick={() => setModalOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" /> Adicionar Depósito
          </Button>
        )}
      </div>

      {error === 'forbidden' && (
        <div className="rounded-md border border-red-500/30 bg-red-500/15 p-3 text-sm font-medium text-red-500">
          O usuário não tem permissão para excluir depósitos. Apenas administradores (ADMIN) podem realizar esta ação.
        </div>
      )}

      {error === 'in_use' && (
        <div className="rounded-md border border-red-500/30 bg-red-500/15 p-3 text-sm font-medium text-red-500">
          Não é possível excluir este depósito porque ele possui produtos em estoque ou histórico de movimentações vinculado.
        </div>
      )}

      {!selectedWarehouse ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {warehouses.map((wh) => {
            const totalUnits = wh.stocks.reduce((acc, s) => acc + s.quantity, 0);
            return (
              <Card
                key={wh.id}
                className="group flex flex-col justify-between transition-all hover:border-emerald-500 hover:bg-emerald-500/5"
              >
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setSelectedId(wh.id);
                  }}
                  className="w-full cursor-pointer text-left"
                >
                  <CardHeader className="flex flex-row items-start justify-between pb-2">
                    <div className="flex items-center gap-2.5">
                      <Warehouse className="h-5 w-5 text-emerald-600" />
                      <div>
                        <CardTitle className="text-base group-hover:text-emerald-500">
                          {wh.name}
                        </CardTitle>
                        <p className="text-xs text-zinc-500">
                          {wh.location || 'Sem endereço cadastrado'}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-500" />
                  </CardHeader>
                  <CardContent className="pt-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{totalUnits} unidades</Badge>
                      <span className="text-xs text-zinc-500">
                        ({wh.stocks.length} produtos)
                      </span>
                    </div>
                  </CardContent>
                </button>

                <div className="flex justify-end border-t border-zinc-200 px-4 py-2 dark:border-zinc-800">
                  <form action={deleteWarehouse.bind(null, wh.id)}>
                    <Button variant="ghost" size="sm" className="h-7 gap-1 text-xs text-red-500 hover:bg-red-500/10">
                      <Trash2 className="h-3.5 w-3.5" /> Excluir
                    </Button>
                  </form>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 p-6 dark:border-zinc-800">
            <div className="flex items-center gap-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedId(null)}
                className="gap-1.5"
              >
                <ArrowLeft className="h-4 w-4" /> Voltar às Lojas
              </Button>
              <div>
                <h2 className="text-base font-semibold">{selectedWarehouse.name}</h2>
                <p className="text-xs text-zinc-500">
                  {selectedWarehouse.location || 'Sem endereço cadastrado'}
                </p>
              </div>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filtrar produto nesta loja..."
                className="pl-8"
              />
            </div>
          </div>

          <CardContent className="pt-6">
            {filteredStocks.length === 0 ? (
              <p className="py-6 text-center text-sm text-zinc-500">
                Nenhum item encontrado neste depósito.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>SKU</TableHead>
                    <TableHead>Produto</TableHead>
                    <TableHead>Saldo no Depósito</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStocks.map((st) => (
                    <TableRow key={st.id}>
                      <TableCell className="font-mono text-xs">{st.productSku}</TableCell>
                      <TableCell className="font-medium">{st.productName}</TableCell>
                      <TableCell className="font-semibold">
                        {st.quantity} {st.productUnit}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}

      <NewWarehouseModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
