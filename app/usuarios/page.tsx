import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/actions/auth';
import { UsersClient } from '@/components/users-client';

export const dynamic = 'force-dynamic';

export default async function UsuariosPage() {
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== 'ADMIN') {
    redirect('/');
  }

  const rawUsers = await prisma.user.findMany({
    include: { _count: { select: { movements: true } } },
    orderBy: { name: 'asc' },
  });

  const users = rawUsers.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    movementsCount: u._count.movements,
  }));

  return <UsersClient users={users} currentUserId={currentUser.id} />;
}
