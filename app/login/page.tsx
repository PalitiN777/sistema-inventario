import { loginAction } from '@/actions/auth';
import { Button, Card, CardContent, CardHeader, CardTitle, Input } from '@/components/ui/primitives';
import { Boxes } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="flex min-h-[80vh] items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-600 text-white">
            <Boxes className="h-6 w-6" />
          </div>
          <CardTitle className="text-xl">Entrar no Organiza Aí</CardTitle>
          <p className="text-xs text-zinc-500">
            Use <strong>admin@inventario.com</strong> ou <strong>operador@inventario.com</strong>
          </p>
        </CardHeader>
        <CardContent>
          {params.error && (
            <div className="mb-4 rounded-md bg-red-500/15 p-3 text-xs text-red-600">
              E-mail não encontrado ou senha vazia. Tente novamente.
            </div>
          )}

          <form action={loginAction} className="space-y-4">
            <div>
              <label className="text-xs font-medium">E-mail</label>
              <Input
                name="email"
                type="email"
                defaultValue="admin@inventario.com"
                required
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-medium">Senha</label>
              <Input
                name="password"
                type="password"
                defaultValue="123456"
                required
                className="mt-1"
              />
            </div>
            <Button type="submit" className="w-full">
              Acessar Sistema
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
