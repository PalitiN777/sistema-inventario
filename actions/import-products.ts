'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export interface ImportRowInput {
  sku: string;
  barcode?: string;
  name: string;
  category: string;
  supplier: string;
  unit?: string;
  costPrice: number;
  salePrice: number;
  minStock: number;
}

export async function importProductsBatch(
  rows: ImportRowInput[]
): Promise<{ ok: true; created: number; updated: number } | { ok: false; error: string }> {
  if (!rows || rows.length === 0) {
    return { ok: false, error: 'A planilha não contém linhas válidas para importar.' };
  }

  let created = 0;
  let updated = 0;

  try {
    for (const row of rows) {
      const name = String(row.name || '').trim();
      const sku = String(row.sku || '').trim() || `PRD-${Math.floor(1000 + Math.random() * 9000)}`;
      if (!name) continue;

      const catName = String(row.category || 'Geral').trim() || 'Geral';
      const supName = String(row.supplier || 'Fornecedor Padrão').trim() || 'Fornecedor Padrão';

      let category = await prisma.category.findFirst({
        where: { name: { equals: catName, mode: 'insensitive' } },
      });
      if (!category) {
        category = await prisma.category.create({ data: { name: catName } });
      }

      let supplier = await prisma.supplier.findFirst({
        where: { name: { equals: supName, mode: 'insensitive' } },
      });
      if (!supplier) {
        supplier = await prisma.supplier.create({
          data: { name: supName, contact: 'Importado via Excel' },
        });
      }

      const existing = await prisma.product.findUnique({ where: { sku } });

      const data = {
        name,
        barcode: row.barcode ? String(row.barcode).trim() : null,
        unit: String(row.unit || 'UN').trim().toUpperCase() || 'UN',
        costPrice: Number(row.costPrice) || 0,
        salePrice: Number(row.salePrice) || 0,
        minStock: Number(row.minStock) || 5,
        categoryId: category.id,
        supplierId: supplier.id,
      };

      if (existing) {
        await prisma.product.update({ where: { id: existing.id }, data });
        updated++;
      } else {
        await prisma.product.create({ data: { sku, ...data } });
        created++;
      }
    }

    revalidatePath('/produtos');
    revalidatePath('/categorias');
    revalidatePath('/fornecedores');
    revalidatePath('/');
    return { ok: true, created, updated };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Erro ao importar produtos da planilha.',
    };
  }
}
