import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { unstable_cache } from 'next/cache';
import './globals.css';
import { ThemeProvider } from '@/components/theme-provider';
import { AppShell } from '@/components/app-shell';
import { prisma } from '@/lib/prisma';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Organiza Aí — Sistema de Gerenciamento de Estoque',
  description: 'Sistema completo de controle de estoque escolar',
};

const getCachedSearchData = unstable_cache(
  async () => {
    const [products, warehouses, suppliers, categories, users] = await Promise.all([
      prisma.product.findMany({
        select: { id: true, sku: true, barcode: true, name: true },
        orderBy: { name: 'asc' },
      }).catch(() => []),
      prisma.warehouse.findMany({
        select: { id: true, name: true, location: true },
        orderBy: { name: 'asc' },
      }).catch(() => []),
      prisma.supplier.findMany({
        select: { id: true, name: true, contact: true },
        orderBy: { name: 'asc' },
      }).catch(() => []),
      prisma.category.findMany({
        select: { id: true, name: true },
        orderBy: { name: 'asc' },
      }).catch(() => []),
      prisma.user.findMany({
        select: { id: true, name: true, email: true, role: true },
        orderBy: { name: 'asc' },
      }).catch(() => []),
    ]);

    return { products, warehouses, suppliers, categories, users };
  },
  ['global-search-data'],
  { revalidate: 60 }
);

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const searchData = await getCachedSearchData();

  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <AppShell searchData={searchData}>
            {children}
          </AppShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
