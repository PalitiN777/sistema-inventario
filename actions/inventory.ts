'use server';

import { prisma } from '@/lib/prisma';
import { MovementType } from '@prisma/client';
import { revalidatePath } from 'next/cache';

export interface MovementInput {
  type: MovementType;
  quantity: number;
  unitCost?: number;
  reason?: string;
  userId: string;
  productId: string;
  fromWarehouseId?: string | null;
  toWarehouseId?: string | null;
  batchCode?: string;
  expirationDate?: string;
}

export async function registerStockMovement(
  input: MovementInput
): Promise<{ ok: true } | { ok: false; error: string }> {
  const {
    type,
    quantity,
    unitCost = 0,
    reason = '',
    userId,
    productId,
    fromWarehouseId,
    toWarehouseId,
    batchCode,
    expirationDate,
  } = input;

  if (!quantity || quantity <= 0) {
    return { ok: false, error: 'A quantidade movimentada deve ser maior que zero.' };
  }

  let validUserId = userId;
  const userExists = validUserId
    ? await prisma.user.findUnique({ where: { id: validUserId } })
    : null;

  if (!userExists) {
    const fallbackUser = await prisma.user.findFirst();
    if (!fallbackUser) {
      return { ok: false, error: 'Nenhum usuário encontrado no sistema para auditar a movimentação.' };
    }
    validUserId = fallbackUser.id;
  }

  try {
    await prisma.$transaction(async (tx) => {
      if (type === 'SAIDA' || type === 'TRANSFERENCIA') {
        if (!fromWarehouseId) {
          throw new Error('Selecione o depósito de origem.');
        }

        const originStock = await tx.productStock.findUnique({
          where: {
            productId_warehouseId: {
              productId,
              warehouseId: fromWarehouseId,
            },
          },
        });

        const currentQty = originStock?.quantity ?? 0;

        if (!originStock || currentQty < quantity) {
          throw new Error(
            `Saldo insuficiente no depósito de origem (Disponível: ${currentQty}, Solicitado: ${quantity}).`
          );
        }

        await tx.productStock.update({
          where: { id: originStock.id },
          data: { quantity: { decrement: quantity } },
        });
      }

      if (type === 'ENTRADA' || type === 'TRANSFERENCIA') {
        if (!toWarehouseId) {
          throw new Error('Selecione o depósito de destino.');
        }

        await tx.productStock.upsert({
          where: {
            productId_warehouseId: {
              productId,
              warehouseId: toWarehouseId,
            },
          },
          update: {
            quantity: { increment: quantity },
          },
          create: {
            productId,
            warehouseId: toWarehouseId,
            quantity,
          },
        });
      }

      if (type === 'ENTRADA' && (batchCode?.trim() || expirationDate)) {
        const finalNumber = batchCode?.trim() || `LOT-${Date.now().toString().slice(-5)}`;
        const expDate = expirationDate ? new Date(`${expirationDate}T12:00:00`) : null;

        await tx.batch.upsert({
          where: {
            productId_number: {
              productId,
              number: finalNumber,
            },
          },
          update: {
            quantity: { increment: quantity },
            ...(expDate ? { expiration: expDate } : {}),
          },
          create: {
            number: finalNumber,
            quantity,
            expiration: expDate,
            productId,
          },
        });
      }

      await tx.stockMovement.create({
        data: {
          type,
          quantity,
          unitCost,
          reason: batchCode?.trim()
            ? `${reason ? reason + ' | ' : ''}Lote: ${batchCode.trim()}`
            : reason,
          userId: validUserId,
          productId,
          fromWarehouseId: type === 'SAIDA' || type === 'TRANSFERENCIA' ? fromWarehouseId : null,
          toWarehouseId: type === 'ENTRADA' || type === 'TRANSFERENCIA' ? toWarehouseId : null,
        },
      });
    });

    revalidatePath('/');
    revalidatePath('/movimentacoes');
    revalidatePath('/produtos');
    revalidatePath('/depositos');
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Erro ao registrar movimentação.',
    };
  }
}

export async function getInventoryAlerts() {
  const thirtyDaysFromNow = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  const [products, expiringBatches] = await Promise.all([
    prisma.product.findMany({
      include: { stocks: true },
    }),
    prisma.batch.findMany({
      where: {
        expiration: {
          lte: thirtyDaysFromNow,
        },
      },
      include: { product: true },
      orderBy: { expiration: 'asc' },
    }),
  ]);

  const lowStockProducts = products
    .map((p) => {
      const totalStock = p.stocks.reduce((acc, s) => acc + s.quantity, 0);
      return { ...p, totalStock };
    })
    .filter((p) => p.totalStock <= p.minStock);

  return {
    lowStockProducts,
    expiringBatches,
  };
}
