'use server';

import { prisma } from '@/lib/prisma';
import { Role } from '@prisma/client';
import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '@/actions/auth';

const PRO_ADMIN_EMAIL = 'admin@inventario.com';

async function requireAdmin() {
  const current = await getCurrentUser();
  if (!current || current.role !== 'ADMIN') {
    return null;
  }
  return current;
}

export async function createUserAction(formData: FormData) {
  if (!(await requireAdmin())) return;

  const name = String(formData.get('name') || '').trim();
  const email = String(formData.get('email') || '').trim().toLowerCase();
  const password = String(formData.get('password') || '').trim();
  const roleInput = String(formData.get('role') || 'OPERATOR');
  const role: Role = roleInput === 'ADMIN' ? 'ADMIN' : 'OPERATOR';

  if (!name || !email || !password) return;

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return;

  await prisma.user.create({
    data: { name, email, password, role },
  });

  revalidatePath('/usuarios');
}

export async function updateUserRoleAction(userId: string, newRole: Role) {
  const admin = await requireAdmin();
  if (!admin || admin.id === userId) return;

  const target = await prisma.user.findUnique({ where: { id: userId } });
  if (!target || target.email.toLowerCase() === PRO_ADMIN_EMAIL) return;

  await prisma.user.update({
    where: { id: userId },
    data: { role: newRole },
  });

  revalidatePath('/usuarios');
}

export async function resetUserPasswordAction(userId: string, newPassword: string) {
  const admin = await requireAdmin();
  if (!admin) return;

  const target = await prisma.user.findUnique({ where: { id: userId } });
  if (!target) return;

  const isTargetPro = target.email.toLowerCase() === PRO_ADMIN_EMAIL;
  const isCurrentPro = admin.email.toLowerCase() === PRO_ADMIN_EMAIL;

  if (isTargetPro && !isCurrentPro) return;

  const clean = newPassword.trim();
  if (clean.length < 4) return;

  await prisma.user.update({
    where: { id: userId },
    data: { password: clean },
  });

  revalidatePath('/usuarios');
}

export async function deleteUserAction(
  userId: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = await requireAdmin();
  if (!admin) {
    return { ok: false, error: 'Apenas administradores podem excluir usuários.' };
  }
  if (admin.id === userId) {
    return { ok: false, error: 'Você não pode excluir a sua própria conta conectada.' };
  }

  const target = await prisma.user.findUnique({ where: { id: userId } });
  if (!target) {
    return { ok: false, error: 'Usuário não encontrado.' };
  }
  if (target.email.toLowerCase() === PRO_ADMIN_EMAIL) {
    return { ok: false, error: 'O ADMIN PRO principal é protegido e não pode ser excluído.' };
  }

  const movsCount = await prisma.stockMovement.count({ where: { userId } });
  if (movsCount > 0) {
    return {
      ok: false,
      error: `Este usuário possui ${movsCount} movimentação(ões) registrada(s) no histórico e não pode ser excluído.`,
    };
  }

  await prisma.user.delete({ where: { id: userId } });
  revalidatePath('/usuarios');
  return { ok: true };
}
