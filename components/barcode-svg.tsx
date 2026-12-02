'use client';

import * as React from 'react';
import JsBarcode from 'jsbarcode';

export function BarcodeSvg({ value }: { value: string }) {
  const svgRef = React.useRef<SVGSVGElement | null>(null);

  React.useEffect(() => {
    if (svgRef.current && value) {
      try {
        JsBarcode(svgRef.current, value, {
          format: 'CODE128',
          width: 1.5,
          height: 36,
          displayValue: true,
          fontSize: 11,
          margin: 0,
        });
      } catch {
        // Ignora valores inválidos enquanto digita
      }
    }
  }, [value]);

  if (!value) return <span className="text-xs text-zinc-400">Sem código</span>;

  return <svg ref={svgRef} className="max-w-[160px]" />;
}
