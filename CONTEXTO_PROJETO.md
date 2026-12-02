# Contexto do Projeto: EstoquePro (`C:\Users\Eduardo\sistema-inventario`)

## Stack & Ambiente
- **Framework:** Next.js 16.4.6 (App Router, Turbopack), React, TypeScript, Tailwind CSS v4.
- **Banco de Dados:** PostgreSQL (Neon) + Prisma ORM (`prisma/schema.prisma`).
- **Hospedagem alvo:** GitHub + Vercel (a publicar).
- **Editor usado pelo usuário:** Bloco de Notas via CMD (`C:\Windows\notepad.exe caminho\arquivo.tsx`), mantendo arquivos curtos (< 210 linhas) para não cortar na colagem.

## Estrutura e Regras de Negócio Implementadas
1. **Autenticação & Perfis (`actions/auth.ts`, `actions/users.ts`, `app/usuarios/page.tsx`):**
   - `ADMIN PRO` (`admin@inventario.com`): proteção total contra edição de perfil, troca de senha ou exclusão por outros `ADMIN`.
   - `ADMIN` comum: gerencia catálogo, movimentações, equipe (exceto ADMIN PRO) e exclusões.
   - `OPERATOR` (exibido como `OPERADOR`): acesso operacional sem exclusões críticas.
2. **Dashboard Executivo (`app/page.tsx`, `components/dashboard-kpis.tsx`):**
   - Card **Produtos Ativos** leva para `/produtos`.
   - Card **Alertas de Estoque Mínimo** abre modal com botão **Repor** por item (`/movimentacoes?type=ENTRADA&productId=...`) e **Registrar Entrada Geral**.
   - Card **Lotes Vencendo (30d)** abre modal com lotes (`Batch.number`, `Batch.expiration`) e botão que filtra `/produtos?filter=expiring`.
3. **Catálogo de Produtos (`app/produtos/page.tsx`, `components/products-client.tsx`, `components/product-modal.tsx`):**
   - Busca sem hífen/acento (`normalize`), visualização em Tabela ou Cards (`components/products-cards-grid.tsx`).
   - **Extrato Individual / Kárdex** (`components/product-kardex-modal.tsx`).
   - **Impressão rápida de etiqueta** por item (`/etiquetas?productId=...`).
   - **Importação em massa via Excel `.xlsx`** (`actions/import-products.ts`, `components/import-products-modal.tsx`).
   - Fornecedor obrigatório no cadastro; exclusão bloqueada se houver movimentações (`StockMovement`).
4. **Movimentações (`app/movimentacoes/page.tsx`, `components/movements-client.tsx`):**
   - Etapa 1 obrigatória (`components/operation-setup-card.tsx`): tudo inicia desmarcado; modo reposição oculta `SAIDA` e permite remover item pré-selecionado.
   - Etapa 2 lado a lado: `components/scan-cart-card.tsx` (com campos de `Lote` e `Validade` na `ENTRADA`, limpando lista com confirmação) e `components/product-picker.tsx` (mostra e valida saldo real da loja de origem em `SAIDA`/`TRANSFERENCIA`).
5. **Depósitos, Fornecedores e Categorias:**
   - **Depósitos** (`components/warehouses-client.tsx`, `components/new-warehouse-modal.tsx`): seleção por cards de loja + filtro interno; bloqueia exclusão se houver estoque ou histórico.
   - **Fornecedores** (`components/suppliers-client.tsx`) e **Categorias** (`components/categories-client.tsx`): modais de cadastro, botão `+ Produto` com vínculo exclusivo travado e bloqueio de exclusão com dica de transferência quando há produtos vinculados.
6. **Etiquetas (`components/labels-client.tsx`, `components/labels-sheet.tsx`) & Busca Global (`components/global-search-modal.tsx`, `lib/search-pages.ts`):**
   - Seleção múltipla de produtos, cópias por item, filtros por categoria/fornecedor e `window.print()`.
   - Busca global `Ctrl+K` indexando páginas, ações rápidas, produtos, usuários, depósitos, fornecedores e categorias.
