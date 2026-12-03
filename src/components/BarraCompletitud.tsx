import { COMPLETITUD, COMPLETITUD_ORDEN } from "@/lib/catalogo";
import type { ConteoCompletitud } from "@/lib/types";

export function ariaCompletitud([c, p, m]: ConteoCompletitud): string {
  return `Completas ${c}, parciales ${p}, mínimas ${m}`;
}

/** Barra apilada con la proporción de prácticas completas, parciales y mínimas. */
export function BarraCompletitud({ conteo, alto = 6, className }: { conteo: ConteoCompletitud; alto?: number; className?: string }) {
  const total = conteo[0] + conteo[1] + conteo[2];
  return (
    <span
      role="img"
      aria-label={ariaCompletitud(conteo)}
      className={className}
      style={{ display: "flex", height: alto, borderRadius: 999, overflow: "hidden", background: "#EEF1EF" }}
    >
      {COMPLETITUD_ORDEN.map((k, i) =>
        conteo[i] > 0 ? (
          <span key={k} style={{ display: "block", height: "100%", width: `${(conteo[i] * 100) / total}%`, background: COMPLETITUD[k].dot }} />
        ) : null,
      )}
    </span>
  );
}

export function PuntoCompletitud({ color, tam = 8 }: { color: string; tam?: number }) {
  return (
    <span
      aria-hidden="true"
      style={{ display: "inline-block", flex: "none", width: tam, height: tam, borderRadius: 999, background: color }}
    />
  );
}

/** Leyenda: punto de color + nombre de cada nivel de completitud. */
export function LeyendaCompletitud({ className }: { className?: string }) {
  return (
    <>
      {COMPLETITUD_ORDEN.map((k) => (
        <span key={k} className={className} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <PuntoCompletitud color={COMPLETITUD[k].dot} />
          {COMPLETITUD[k].nombre}
        </span>
      ))}
    </>
  );
}
