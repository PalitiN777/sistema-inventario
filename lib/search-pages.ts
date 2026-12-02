import {
  Barcode,
  CalendarClock,
  ClipboardCheck,
  FileSpreadsheet,
  FolderTree,
  LayoutDashboard,
  Package,
  Printer,
  Truck,
  Users,
  Warehouse,
} from 'lucide-react';

export const QUICK_PAGES = [
  { label: 'Dashboard Executivo (Início)', keywords: 'inicio painel graficos resumo indicadores', href: '/', icon: LayoutDashboard },
  { label: 'Nova Movimentação (Entrada / Saída / Transferência)', keywords: 'bipar saida entrada transferir lote validade estoque', href: '/movimentacoes', icon: Barcode },
  { label: 'Catálogo de Produtos (Cadastrar / Importar Excel / Kárdex)', keywords: 'novo produto sku preco unidade importar planilha extrato kardex', href: '/produtos', icon: Package },
  { label: 'Produtos Vencidos ou Próximos do Vencimento (30d)', keywords: 'vencimento validade lotes vencidos alerta', href: '/produtos?filter=expiring', icon: CalendarClock },
  { label: 'Depósitos e Lojas', keywords: 'almoxarifado filial galpao local', href: '/depositos', icon: Warehouse },
  { label: 'Fornecedores', keywords: 'parceiros compras contato', href: '/fornecedores', icon: Truck },
  { label: 'Categorias', keywords: 'grupos tipos classificacao', href: '/categorias', icon: FolderTree },
  { label: 'Balanço Físico (Contagem Cega)', keywords: 'inventario contagem divergencia ajuste', href: '/inventario-fisico', icon: ClipboardCheck },
  { label: 'Relatórios e Curva ABC (Exportar Excel)', keywords: 'planilha xlsx financeiro abc', href: '/relatorios', icon: FileSpreadsheet },
  { label: 'Imprimir Etiquetas (Código de Barras)', keywords: 'impressao ean barcode etiquetas', href: '/etiquetas', icon: Printer },
  { label: 'Equipe & Usuários (Permissões / Senhas / Admin)', keywords: 'equipe usuarios operador admin pro senha acesso', href: '/usuarios', icon: Users },
];
