'use client';

import { Button } from '@/components/ui/primitives';
import { Printer } from 'lucide-react';

export function PrintButton() {
  return (
    <Button onClick={() => window.print()} className="gap-2">
      <Printer className="h-4 w-4" />
      Imprimir Etiquetas
    </Button>
  );
}
