import type { ReactNode } from "react";

import { ROLES } from "@/lib/catalogo";
import type { RolIA } from "@/lib/types";

const TRAZOS: Record<RolIA, ReactNode> = {
  productor: (
    <>
      <path d="M21 10V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l1.5-.9" />
      <path d="M3.3 7 12 12l8.7-5" />
      <path d="M12 22V12" />
      <path d="m16 18 2 2 4-4" />
    </>
  ),
  generador_insumos: (
    <>
      <rect x="8" y="2" width="12" height="15" rx="2" />
      <path d="M4 6v13a2 2 0 0 0 2 2h10" />
      <path d="M12 7h4" />
      <path d="M12 11h4" />
    </>
  ),
  objeto_critica: (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h4" />
      <path d="M14 2v6h6" />
      <circle cx="16" cy="16" r="3" />
      <path d="m21 21-2.8-2.8" />
    </>
  ),
  colaborador: (
    <>
      <circle cx="9" cy="12" r="6" />
      <circle cx="15" cy="12" r="6" />
    </>
  ),
  guia: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="m16.2 7.8-2.1 6.3-6.3 2.1 2.1-6.3z" />
    </>
  ),
  explicador: (
    <>
      <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
      <path d="M9 18h6" />
      <path d="M10 22h4" />
    </>
  ),
  evaluador: (
    <>
      <rect x="8" y="2" width="8" height="4" rx="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <path d="m9 14 2 2 4-4" />
    </>
  ),
  simulador: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M8 10h.01" />
      <path d="M16 10h.01" />
      <path d="M8.5 15a4 4 0 0 0 7 0" />
    </>
  ),
  no_reportado: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3" />
      <path d="M12 17h.01" />
    </>
  ),
};

interface RoleIconProps {
  rol: RolIA;
  size?: number;
  /** Si es decorativo (el nombre del rol ya está escrito al lado), se oculta a lectores de pantalla. */
  decorativo?: boolean;
}

/** Ícono de un rol de la IA. Hereda el color del texto. */
export function RoleIcon({ rol, size = 24, decorativo = false }: RoleIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flex: "none" }}
      {...(decorativo ? { "aria-hidden": true } : { role: "img", "aria-label": `Rol de la IA: ${ROLES[rol].nombre}` })}
    >
      {TRAZOS[rol]}
    </svg>
  );
}

/** Ícono de rol dentro de un cuadro con el color del rol. */
export function RoleBadge({ rol, box, size, title }: { rol: RolIA; box: number; size: number; title?: string }) {
  const r = ROLES[rol];
  return (
    <span
      title={title}
      style={{
        display: "inline-flex",
        flex: "none",
        width: box,
        height: box,
        borderRadius: 6,
        alignItems: "center",
        justifyContent: "center",
        background: r.bg,
        color: r.fg,
      }}
    >
      <RoleIcon rol={rol} size={size} decorativo={!title} />
    </span>
  );
}
