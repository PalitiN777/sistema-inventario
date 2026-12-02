'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { createCategory, deleteCategory } from '@/actions/catalog';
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

export interface CategoryItem {
  id: string;
  name: string;
  productsCount: number;
}

export function CategoriesClient({
  categories,
  suppliers,
  error,
}: {
  categories: CategoryItem[];
  suppliers: { id: string; name: string }[];
  error?: string;
}) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = React.useState(false);
  const [confirmDelete, setConfirmDelete] = React.useState<CategoryItem | null>(null);
  const [productCategory, setProductCategory] = React.useState<CategoryItem | null>(null);
  const [blockedMsg, setBlockedMsg] = React.useState('');

  function handleDeleteClick(cat: CategoryItem) {
    if (cat.productsCount > 0) {
      setBlockedMsg(
        `Não é possível excluir "${cat.name}" porque há ${cat.productsCount} produto(s) vinculado(s). Dica: acesse a aba "Produtos", edite esses itens para movê-los para outra categoria (ou exclua-os, caso não tenham histórico) e tente novamente.`
      );
      return;
    }
    setBlockedMsg('');
    setConfirmDelete(cat);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Categorias</h1>
          <p className="text-sm text-zinc-500">Organize o catálogo ou adicione itens direto em cada grupo.</p>
        </div>
        <Button type="button" onClick={() => setModalOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" /> Nova Categoria
        </Button>
      </div>

      {error === 'forbidden' && (
        <div className="rounded-md border border-red-500/30 bg-red-500/15 p-3 text-sm font-medium text-red-500">
          O usuário não tem permissão para excluir categorias. Apenas administradores (ADMIN) podem realizar esta ação.
        </div>
      )}

      {(error === 'in_use' || blockedMsg) && (
        <div className="rounded-md border border-red-500/30 bg-red-500/15 p-3 text-sm font-medium text-red-500">
          {blockedMsg ||
            'Não é possível excluir esta categoria porque existem produtos vinculados a ela. Dica: acesse a aba "Produtos", mova os itens para outra categoria e tente novamente.'}
        </div>
      )}

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Categoria</TableHead>
                <TableHead>Qtd. Produtos</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map((cat) => {
                const hasProducts = cat.productsCount > 0;
                return (
                  <TableRow key={cat.id}>
                    <TableCell className="font-medium">{cat.name}</TableCell>
                    <TableCell>{cat.productsCount}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setProductCategory(cat)}
                          className="h-8 gap-1.5 text-xs"
                        >
                          <PackagePlus className="h-3.5 w-3.5 text-emerald-500" /> + Produto
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          title={hasProducts ? 'Categoria com produtos vinculados não pode ser excluída' : 'Excluir categoria'}
                          onClick={() => handleDeleteClick(cat)}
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

      {/* Modal de Nova Categoria */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
              <h2 className="text-lg font-bold">Nova Categoria</h2>
              <Button type="button" variant="ghost" size="icon" onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <form
              action={async (fd) => {
                await createCategory(fd);
                setModalOpen(false);
              }}
              className="mt-4 space-y-4"
            >
              <div>
                <label className="text-xs font-medium">Nome da Categoria *</label>
                <Input name="name" placeholder="Ex: Periféricos, Embalagens..." required autoFocus className="mt-1" />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancelar</Button>
                <Button type="submit">Criar Categoria</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Adicionar Produto direto na Categoria */}
      {productCategory && (
        <ProductModal
          open={Boolean(productCategory)}
          onClose={() => {
            setProductCategory(null);
            router.refresh();
          }}
          editing={null}
          categories={[{ id: productCategory.id, name: productCategory.name }]}
          suppliers={suppliers}
        />
      )}

      {/* Modal de Confirmação de Exclusão */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-lg font-bold">Excluir Categoria</h2>
            <p className="mt-2 text-sm text-zinc-500">
              Tem certeza que deseja excluir a categoria <strong>{confirmDelete.name}</strong>?
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setConfirmDelete(null)}>Cancelar</Button>
              <form
                action={async () => {
                  await deleteCategory(confirmDelete.id);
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
