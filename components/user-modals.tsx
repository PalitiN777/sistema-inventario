'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { createUserAction, resetUserPasswordAction } from '@/actions/users';
import { UserRow } from '@/components/users-client';
import { Button, Input } from '@/components/ui/primitives';
import { X } from 'lucide-react';

export function UserModals({
  newOpen,
  onCloseNew,
  passUser,
  onClosePass,
}: {
  newOpen: boolean;
  onCloseNew: () => void;
  passUser: UserRow | null;
  onClosePass: () => void;
}) {
  const router = useRouter();
  const [newPass, setNewPass] = React.useState('');

  async function handleResetPass(e: React.FormEvent) {
    e.preventDefault();
    if (!passUser || newPass.trim().length < 4) return;
    await resetUserPasswordAction(passUser.id, newPass);
    setNewPass('');
    onClosePass();
    router.refresh();
  }

  return (
    <>
      {newOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
              <h2 className="text-lg font-bold">Cadastrar Novo Usuário</h2>
              <Button type="button" variant="ghost" size="icon" onClick={onCloseNew}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <form
              action={async (fd) => {
                await createUserAction(fd);
                onCloseNew();
                router.refresh();
              }}
              className="mt-4 space-y-3"
            >
              <div>
                <label className="text-xs font-medium">Nome Completo *</label>
                <Input name="name" placeholder="Ex: Maria Oliveira" required autoFocus className="mt-1" />
              </div>
              <div>
                <label className="text-xs font-medium">E-mail de Login *</label>
                <Input name="email" type="email" placeholder="maria@empresa.com" required className="mt-1" />
              </div>
              <div>
                <label className="text-xs font-medium">Senha Inicial *</label>
                <Input name="password" type="password" minLength={4} placeholder="Mínimo 4 caracteres" required className="mt-1" />
              </div>
              <div>
                <label className="text-xs font-medium">Perfil de Acesso *</label>
                <select name="role" defaultValue="OPERATOR" className="mt-1 h-9 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900">
                  <option value="OPERATOR">OPERADOR (Movimentações e Consultas)</option>
                  <option value="ADMIN">ADMIN (Acesso Total, exceto ADMIN PRO)</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={onCloseNew}>Cancelar</Button>
                <Button type="submit">Criar Usuário</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {passUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-lg font-bold">Nova Senha</h2>
            <p className="mt-1 text-xs text-zinc-500">Definir nova senha para <strong>{passUser.name}</strong>:</p>
            <form onSubmit={handleResetPass} className="mt-4 space-y-4">
              <Input type="password" minLength={4} value={newPass} onChange={(e) => setNewPass(e.target.value)} placeholder="Digite a nova senha..." required autoFocus />
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={onClosePass}>Cancelar</Button>
                <Button type="submit">Salvar Senha</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
