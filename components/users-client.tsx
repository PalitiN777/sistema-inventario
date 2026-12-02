'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Role } from '@prisma/client';
import { deleteUserAction, updateUserRoleAction } from '@/actions/users';
import { UserModals } from '@/components/user-modals';
import {
  Badge,
  Button,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/primitives';
import { Crown, KeyRound, Lock, ShieldCheck, Trash2, UserPlus } from 'lucide-react';

const PRO_ADMIN_EMAIL = 'admin@inventario.com';

export interface UserRow {
  id: string;
  name: string;
  email: string;
  role: Role;
  movementsCount: number;
}

export function UsersClient({
  users,
  currentUserId,
}: {
  users: UserRow[];
  currentUserId: string;
}) {
  const router = useRouter();
  const [newOpen, setNewOpen] = React.useState(false);
  const [passUser, setPassUser] = React.useState<UserRow | null>(null);
  const [errorMsg, setErrorMsg] = React.useState('');

  const currentUser = users.find((u) => u.id === currentUserId);
  const isCurrentPro = currentUser?.email.toLowerCase() === PRO_ADMIN_EMAIL;

  async function handleRoleToggle(u: UserRow) {
    setErrorMsg('');
    const nextRole: Role = u.role === 'ADMIN' ? 'OPERATOR' : 'ADMIN';
    await updateUserRoleAction(u.id, nextRole);
    router.refresh();
  }

  async function handleDelete(u: UserRow) {
    setErrorMsg('');
    const res = await deleteUserAction(u.id);
    if (!res.ok) setErrorMsg(res.error);
    else router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Equipe & Usuários</h1>
          <p className="text-sm text-zinc-500">Gerencie acessos, perfis de permissão e senhas da equipe.</p>
        </div>
        <Button type="button" onClick={() => setNewOpen(true)} className="gap-2">
          <UserPlus className="h-4 w-4" /> Novo Usuário
        </Button>
      </div>

      {errorMsg && (
        <div className="rounded-md border border-red-500/30 bg-red-500/15 p-3 text-sm font-medium text-red-500">
          {errorMsg}
        </div>
      )}

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>E-mail de Acesso</TableHead>
                <TableHead>Perfil</TableHead>
                <TableHead>Movimentações</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => {
                const isSelf = u.id === currentUserId;
                const isPro = u.email.toLowerCase() === PRO_ADMIN_EMAIL;
                const protectedFromCurrent = isPro && !isCurrentPro;

                return (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">
                      {u.name} {isSelf && <span className="text-xs text-emerald-500">(Você)</span>}
                    </TableCell>
                    <TableCell className="text-xs text-zinc-500">{u.email}</TableCell>
                    <TableCell>
                      {isPro ? (
                        <Badge className="gap-1 bg-amber-500 font-bold text-zinc-950">
                          <Crown className="h-3 w-3" /> ADMIN PRO
                        </Badge>
                      ) : (
                        <Badge variant={u.role === 'ADMIN' ? 'default' : 'secondary'}>
                          {u.role === 'ADMIN' ? 'ADMIN' : 'OPERADOR'}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>{u.movementsCount}</TableCell>
                    <TableCell className="text-right">
                      {protectedFromCurrent ? (
                        <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
                          <Lock className="h-3.5 w-3.5" /> Protegido
                        </span>
                      ) : (
                        <div className="flex items-center justify-end gap-1.5">
                          {!isSelf && !isPro && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => handleRoleToggle(u)}
                              className="h-7 gap-1 text-xs"
                            >
                              <ShieldCheck className="h-3.5 w-3.5 text-blue-500" />
                              {u.role === 'ADMIN' ? 'Tornar Operador' : 'Tornar Admin'}
                            </Button>
                          )}
                          <Button type="button" variant="ghost" size="icon" title="Redefinir senha" onClick={() => setPassUser(u)}>
                            <KeyRound className="h-4 w-4 text-amber-500" />
                          </Button>
                          {!isSelf && !isPro && (
                            <Button type="button" variant="ghost" size="icon" title="Excluir usuário" onClick={() => handleDelete(u)}>
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          )}
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <UserModals
        newOpen={newOpen}
        onCloseNew={() => setNewOpen(false)}
        passUser={passUser}
        onClosePass={() => setPassUser(null)}
      />
    </div>
  );
}
