import { PrismaClient, Role, MovementType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Iniciando seed do banco de dados...');

  // 1. Usuários
  const admin = await prisma.user.upsert({
    where: { email: 'admin@inventario.com' },
    update: {},
    create: {
      name: 'Administrador Geral',
      email: 'admin@inventario.com',
      password: 'hashed_password_123',
      role: Role.ADMIN,
    },
  });

  const operator = await prisma.user.upsert({
    where: { email: 'operador@inventario.com' },
    update: {},
    create: {
      name: 'Operador Logístico',
      email: 'operador@inventario.com',
      password: 'hashed_password_123',
      role: Role.OPERATOR,
    },
  });

  // 2. Depósitos (2 depósitos)
  const depCentral = await prisma.warehouse.upsert({
    where: { name: 'Depósito Central' },
    update: {},
    create: { name: 'Depósito Central', location: 'Galpão A - Matriz' },
  });

  const lojaFilial = await prisma.warehouse.upsert({
    where: { name: 'Loja Filial Centro' },
    update: {},
    create: { name: 'Loja Filial Centro', location: 'Av. Principal, 500' },
  });

  // 3. Categorias (5 categorias)
  const catNames = ['Eletrônicos', 'Periféricos', 'Cabos e Adaptadores', 'Escritório', 'Embalagens'];
  const categories = [];
  for (const name of catNames) {
    const cat = await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    categories.push(cat);
  }

  // 4. Fornecedores (3 fornecedores)
  const supData = [
    { name: 'TechDistribuidora Brasil', contact: 'contato@techdist.com.br' },
    { name: 'Suprimentos Express Ltda', contact: '(48) 99999-1111' },
    { name: 'Global Importados', contact: 'vendas@globalimp.com' },
  ];
  const suppliers = [];
  for (const s of supData) {
    const sup = await prisma.supplier.upsert({
      where: { name: s.name },
      update: {},
      create: s,
    });
    suppliers.push(sup);
  }

  // 5. Produtos (25 produtos realistas) + Estoque + Lotes
  const products = [];
  for (let i = 1; i <= 25; i++) {
    const sku = `PRD-${String(i).padStart(4, '0')}`;
    const barcode = `789100000${String(i).padStart(4, '0')}`;
    const costPrice = Number((15 + i * 7.5).toFixed(2));
    const salePrice = Number((costPrice * 1.45).toFixed(2));

    const product = await prisma.product.upsert({
      where: { sku },
      update: {},
      create: {
        sku,
        barcode,
        name: `Produto Exemplo ${i} - ${catNames[i % 5]}`,
        description: `Descrição técnica detalhada do item ${i}`,
        unit: i % 5 === 4 ? 'CX' : 'UN',
        costPrice,
        salePrice,
        minStock: 10,
        categoryId: categories[i % 5].id,
        supplierId: suppliers[i % 3].id,
      },
    });
    products.push(product);

    // Saldo nos 2 depósitos
    const qtyCentral = i <= 4 ? 5 : 25 + i; // Primeiros 4 com estoque baixo para testar alertas
    const qtyFilial = 10 + (i % 15);

    await prisma.productStock.upsert({
      where: { productId_warehouseId: { productId: product.id, warehouseId: depCentral.id } },
      update: { quantity: qtyCentral },
      create: { productId: product.id, warehouseId: depCentral.id, quantity: qtyCentral },
    });

    await prisma.productStock.upsert({
      where: { productId_warehouseId: { productId: product.id, warehouseId: lojaFilial.id } },
      update: { quantity: qtyFilial },
      create: { productId: product.id, warehouseId: lojaFilial.id, quantity: qtyFilial },
    });

    // Lotes (alguns próximos do vencimento para testar alertas)
    const expDate = new Date();
    expDate.setDate(expDate.getDate() + (i <= 5 ? 12 : 120));

    await prisma.batch.upsert({
      where: { productId_number: { productId: product.id, number: `LOTE-2026-${i}` } },
      update: {},
      create: {
        number: `LOTE-2026-${i}`,
        expiration: expDate,
        quantity: qtyCentral,
        productId: product.id,
      },
    });
  }

  // 6. Movimentações (40 movimentações variadas nos últimos 30 dias)
  const existingMovs = await prisma.stockMovement.count();
  if (existingMovs === 0) {
    for (let m = 1; m <= 40; m++) {
      const prod = products[m % products.length];
      const types = [MovementType.ENTRADA, MovementType.SAIDA, MovementType.TRANSFERENCIA, MovementType.AJUSTE];
      const type = types[m % 4];
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - (m % 28));

      await prisma.stockMovement.create({
        data: {
          type,
          quantity: (m % 8) + 1,
          unitCost: prod.costPrice,
          reason: `Movimentação inicial #${m}`,
          date: pastDate,
          userId: m % 2 === 0 ? admin.id : operator.id,
          productId: prod.id,
          fromWarehouseId: type !== MovementType.ENTRADA ? depCentral.id : null,
          toWarehouseId: type === MovementType.ENTRADA || type === MovementType.TRANSFERENCIA ? lojaFilial.id : null,
        },
      });
    }
  }

  console.log('Seed concluído com sucesso! 2 depósitos, 5 categorias, 3 fornecedores, 25 produtos e 40 movimentações.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
