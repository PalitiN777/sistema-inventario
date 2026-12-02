'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { createSupplier, deleteSupplier } from '@/actions/catalog';
import { ProductModal } from '@/components/product-modal';
import {
  Button,
  Card,
  CardContent,
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/primitives';
import { PackagePlus, Plus, Trash2, X } from 'lucide-react';

export interface SupplierItem {
  id: string;
  name: string;
  contact: string | null;
  productsCount: number;
}

export function SuppliersClient({
  suppliers,
  categories,
  error,
}: {
  suppliers: SupplierItem[];
  categories: { id: string; name: string }[];
  error?: string;
}) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = React.useState(false);
  const [confirmDelete, setConfirmDelete] = React.useState<SupplierItem | null>(null);
  const [productSupplier, setProductSupplier] = React.useState<SupplierItem | null>(null);
  const [blockedMsg, setBlockedMsg] = React.useState('');

  function handleDeleteClick(sup: SupplierItem) {
    if (sup.productsCount > 0) {
      setBlockedMsg(
        `Não é possível excluir "${sup.name}" porque há ${sup.productsCount} produto(s) vinculado(s). Dica: acesse a aba "Produtos", edite esses itens para transferi-los a outro fornecedor (ou exclua-os, caso não tenham histórico) e tente novamente.`
      );
      return;
    }
    setBlockedMsg('');
    setConfirmDelete(sup);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Fornecedores</h1>
          <p className="text-sm text-zinc-500">Gerencie parceiros ou adicione produtos direto para cada fornecedor.</p>
        </div>
        <Button type="button" onClick={() => setModalOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" /> Novo Fornecedor
        </Button>
      </div>

      {error === 'forbidden' && (
        <div className="rounded-md border border-red-500/30 bg-red-500/15 p-3 text-sm font-medium text-red-500">
          O usuário não tem permissão para excluir fornecedores. Apenas administradores (ADMIN) podem realizar esta ação.
        </div>
      )}

      {(error === 'in_use' || blockedMsg) && (
        <div className="rounded-md border border-red-500/30 bg-red-500/15 p-3 text-sm font-medium text-red-500">
          {blockedMsg ||
            'Não é possível excluir este fornecedor porque existem produtos vinculados a ele. Dica: acesse a aba "Produtos", transfira os itens para outro fornecedor e tente novamente.'}
        </div>
      )}

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fornecedor</TableHead>
                <TableHead>Contato</TableHead>
                <TableHead>Produtos Vinculados</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {suppliers.map((sup) => {
                const hasProducts = sup.productsCount > 0;
                return (
                  <TableRow key={sup.id}>
                    <TableCell className="font-medium">{sup.name}</TableCell>
                    <TableCell className="text-zinc-500">{sup.contact || '—'}</TableCell>
                    <TableCell>{sup.productsCount}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setProductSupplier(sup)}
                          className="h-8 gap-1.5 text-xs"
                        >
                          <PackagePlus className="h-3.5 w-3.5 text-emerald-500" /> + Produto
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          title={hasProducts ? 'Fornecedor com produtos vinculados não pode ser excluído' : 'Excluir fornecedor'}
                          onClick={() => handleDeleteClick(sup)}
                          className={hasProducts ? 'cursor-not-allowed opacity-40' : ''}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Modal de Novo Fornecedor */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
              <h2 className="text-lg font-bold">Novo Fornecedor</h2>
              <Button type="button" variant="ghost" size="icon" onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <form
              action={async (fd) => {
                await createSupplier(fd);
                setModalOpen(false);
              }}
              className="mt-4 space-y-4"
            >
              <div>
                <label className="text-xs font-medium">Razão Social / Nome *</label>
                <Input name="name" placeholder="Ex: Distribuidora Brasil Ltda" required autoFocus className="mt-1" />
              </div>

              <div>
                <label className="text-xs font-medium">E-mail ou Telefone *</label>
                <Input name="contact" placeholder="Ex: contato@empresa.com ou (48) 99999-1111" required className="mt-1" />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancelar</Button>
                <Button type="submit">Salvar Fornecedor</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Adicionar Produto direto no Fornecedor */}
      {productSupplier && (
        <ProductModal
          open={Boolean(productSupplier)}
          onClose={() => {
            setProductSupplier(null);
            router.refresh();
          }}
          editing={null}
          categories={categories}
          suppliers={[{ id: productSupplier.id, name: productSupplier.name }]}
        />
      )}

      {/* Modal de Confirmação de Exclusão */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-lg font-bold">Excluir Fornecedor</h2>
            <p className="mt-2 text-sm text-zinc-500">
              Tem certeza que deseja excluir o fornecedor <strong>{confirmDelete.name}</strong>?
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setConfirmDelete(null)}>Cancelar</Button>
              <form
                action={async () => {
                  await deleteSupplier(confirmDelete.id);
                  setConfirmDelete(null);
                }}
              >
                <Button type="submit" variant="destructive">Sim, Excluir</Button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
