'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/actions/auth';

async function isAdmin() {
  const user = await getCurrentUser();
  return user?.role === 'ADMIN';
}

// --- PRODUTOS ---
export async function saveProduct(formData: FormData) {
  const id = formData.get('id') as string | null;
  const name = String(formData.get('name') || '');
  const sku = String(formData.get('sku') || `PRD-${Date.now().toString().slice(-5)}`);
  const barcode = String(formData.get('barcode') || '').trim() || null;
  const description = String(formData.get('description') || '');
  const image = String(formData.get('image') || '').trim() || null;
  const unit = String(formData.get('unit') || 'UN');
  const costPrice = Number(formData.get('costPrice') || 0);
  const salePrice = Number(formData.get('salePrice') || 0);
  const minStock = Number(formData.get('minStock') || 0);
  const categoryId = String(formData.get('categoryId') || '');
  const supplierId = String(formData.get('supplierId') || '') || null;

  const data = {
    name,
    sku,
    barcode,
    description,
    image,
    unit,
    costPrice,
    salePrice,
    minStock,
    categoryId,
    supplierId,
  };

  if (id) {
    await prisma.product.update({ where: { id }, data });
  } else {
    await prisma.product.create({ data });
  }

  revalidatePath('/produtos');
  revalidatePath('/');
}

export async function deleteProduct(id: string): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!(await isAdmin())) {
    return { ok: false, error: 'O usuário não tem permissão para excluir produtos.' };
  }

  const movementsCount = await prisma.stockMovement.count({ where: { productId: id } });
  if (movementsCount > 0) {
    return {
      ok: false,
      error: `Este produto possui ${movementsCount} movimentação(ões) no histórico auditável e não pode ser excluído.`,
    };
  }

  await prisma.$transaction([
    prisma.productStock.deleteMany({ where: { productId: id } }),
    prisma.batch.deleteMany({ where: { productId: id } }),
    prisma.product.delete({ where: { id } }),
  ]);

  revalidatePath('/produtos');
  revalidatePath('/');
  return { ok: true };
}

// --- DEPÓSITOS ---
export async function createWarehouse(formData: FormData) {
  const name = String(formData.get('name') || '');
  const location = String(formData.get('location') || '');
  if (!name) return;
  await prisma.warehouse.create({ data: { name, location } });
  revalidatePath('/depositos');
}

export async function deleteWarehouse(id: string) {
  if (!(await isAdmin())) redirect('/depositos?error=forbidden');

  const [stocksCount, movsCount] = await Promise.all([
    prisma.productStock.count({ where: { warehouseId: id, quantity: { gt: 0 } } }),
    prisma.stockMovement.count({ where: { OR: [{ fromWarehouseId: id }, { toWarehouseId: id }] } }),
  ]);

  if (stocksCount > 0 || movsCount > 0) {
    redirect('/depositos?error=in_use');
  }

  await prisma.productStock.deleteMany({ where: { warehouseId: id } });
  await prisma.warehouse.delete({ where: { id } });
  revalidatePath('/depositos');
}

// --- FORNECEDORES ---
export async function createSupplier(formData: FormData) {
  const name = String(formData.get('name') || '');
  const contact = String(formData.get('contact') || '');
  if (!name) return;
  await prisma.supplier.create({ data: { name, contact } });
  revalidatePath('/fornecedores');
}

export async function deleteSupplier(id: string) {
  if (!(await isAdmin())) redirect('/fornecedores?error=forbidden');

  const productsCount = await prisma.product.count({ where: { supplierId: id } });
  if (productsCount > 0) {
    redirect('/fornecedores?error=in_use');
  }

  await prisma.supplier.delete({ where: { id } });
  revalidatePath('/fornecedores');
}

// --- CATEGORIAS ---
export async function createCategory(formData: FormData) {
  const name = String(formData.get('name') || '');
  if (!name) return;
  await prisma.category.create({ data: { name } });
  revalidatePath('/categorias');
}

export async function deleteCategory(id: string) {
  if (!(await isAdmin())) redirect('/categorias?error=forbidden');
  const productsCount = await prisma.product.count({ where: { categoryId: id } });
  if (productsCount > 0) redirect('/categorias?error=in_use');
  await prisma.category.delete({ where: { id } });
  revalidatePath('/categorias');
}
