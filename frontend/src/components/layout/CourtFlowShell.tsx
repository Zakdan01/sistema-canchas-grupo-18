"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { CircleUserRound, Home, LogOut, Menu, Trophy, X } from "lucide-react";
import { AuthService } from "@/services/api";
import styles from "./CourtFlowShell.module.css";

type User = { nombres?: string; apellido_paterno?: string; correo?: string; rol?: string };
type NavItem = { label: string; href: string; icon: typeof Home };

const menus: Record<string, NavItem[]> = {
  CLIENTE: [
    { label: "Inicio", href: "/portal", icon: Home },
    { label: "Eventos", href: "/eventos", icon: Trophy },
    { label: "Mi perfil", href: "/perfil", icon: CircleUserRound },
  ],
  EMPLEADO: [
    { label: "Inicio", href: "/portal", icon: Home },
    { label: "Eventos", href: "/eventos", icon: Trophy },
    { label: "Mi perfil", href: "/perfil", icon: CircleUserRound },
  ],
  ADMINISTRADOR: [
    { label: "Inicio", href: "/portal", icon: Home },
    { label: "Eventos", href: "/eventos", icon: Trophy },
    { label: "Mi perfil", href: "/perfil", icon: CircleUserRound },
  ],
};

const publicPaths = new Set(["/", "/login", "/registro"]);

export default function CourtFlowShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    try { const raw = localStorage.getItem("usuario"); setUser(raw ? JSON.parse(raw) as User : null); } catch { setUser(null); }
  }, [pathname]);
  useEffect(() => setOpen(false), [pathname]);
  const role = user?.rol?.toUpperCase() || "CLIENTE";
  const nav = menus[role] || menus.CLIENTE;
  const current = useMemo(() => nav.find((item) => pathname === item.href || (item.href !== "/portal" && pathname.startsWith(`${item.href}/`))), [nav, pathname]);
  if (publicPaths.has(pathname)) return children;
  const name = [user?.nombres, user?.apellido_paterno].filter(Boolean).join(" ") || user?.correo || "Usuario";
  const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  return <div className={`${styles.shell} courtflow-shell`}>
    {open && <button className={styles.overlay} aria-label="Cerrar menú" onClick={() => setOpen(false)} />}
    <aside className={`${styles.sidebar} ${open ? styles.open : ""}`}>
      <Link href="/portal" className={styles.brand}><span className={styles.mark}>CF</span><span><strong>CourtFlow</strong><small>Eventos y servicios sociales</small></span></Link>
      <nav className={styles.nav} aria-label="Navegación principal"><div className={styles.navLabel}>{role === "CLIENTE" ? "Mi espacio" : role === "EMPLEADO" ? "Portal de empleado" : "Administración"}</div>
        {nav.map(({ label, href, icon: Icon }) => <Link key={href} href={href} className={`${styles.link} ${current?.href === href ? styles.active : ""}`}><Icon size={19} strokeWidth={1.8}/><span>{label}</span></Link>)}
      </nav>
      <div className={styles.sidebarFooter}><button className={styles.logout} onClick={() => { AuthService.cerrarSesion(); router.push("/"); }}><LogOut size={19}/>Cerrar sesión</button></div>
    </aside>
    <div className={styles.workspace}>
      <header className={styles.topbar}>
        <button className={styles.menuButton} aria-label={open ? "Cerrar menú" : "Abrir menú"} onClick={() => setOpen(!open)}>{open ? <X size={20}/> : <Menu size={20}/>}</button>
        <div className={styles.topTitle}><strong>{current?.label || "CourtFlow"}</strong><span>Gestiona eventos y servicios sociales desde un solo lugar</span></div>
        <div className={styles.topActions}><Link href="/perfil" className={styles.profile}><span className={styles.avatar}>{initials || "U"}</span><span className={styles.profileText}><strong>{name}</strong><small>{role.toLowerCase()}</small></span></Link></div>
      </header>
      <div className={`${styles.content} courtflow-content`}>{children}</div>
    </div>
  </div>;
}
