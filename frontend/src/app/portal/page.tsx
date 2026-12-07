"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleUserRound, Trophy, ArrowRight } from "lucide-react";
import styles from "./portal.module.css";

type Usuario = { nombres?: string; correo?: string; rol?: string };
const modules = {
  CLIENTE: [
    ["Eventos y servicios sociales", "/eventos", "Consulta la agenda de eventos y actividades sociales.", Trophy],
    ["Mi perfil", "/perfil", "Actualiza tus datos personales y de contacto.", CircleUserRound],
  ],
  EMPLEADO: [
    ["Eventos y servicios sociales", "/eventos", "Administra actividades, eventos y servicios sociales.", Trophy],
    ["Mi perfil", "/perfil", "Actualiza tus datos personales y de contacto.", CircleUserRound],
  ],
  ADMINISTRADOR: [
    ["Eventos y servicios sociales", "/eventos", "Organiza eventos, servicios sociales y sus espacios.", Trophy],
    ["Mi perfil", "/perfil", "Actualiza tus datos personales y de contacto.", CircleUserRound],
  ],
} as const;

export default function PortalPage() {
  const router = useRouter();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  useEffect(() => {
    const raw = localStorage.getItem("usuario");
    const token = localStorage.getItem("access_token") ?? localStorage.getItem("token");
    if (!raw || !token) { router.replace("/login"); return; }
    try { setUsuario(JSON.parse(raw) as Usuario); } catch { router.replace("/login"); }
  }, [router]);
  if (!usuario) return <main className={styles.loading}>Preparando tu espacio…</main>;
  const role = (usuario.rol?.toUpperCase() || "CLIENTE") as keyof typeof modules;
  const items = modules[role] || modules.CLIENTE;
  return <main className={styles.page}>
    <section className={styles.hero}>
      <span className={styles.eyebrow}>TU CENTRO DE OPERACIONES</span>
      <h1>¡Hola{usuario.nombres ? `, ${usuario.nombres}` : ""}!</h1>
      <p>{role === "CLIENTE" ? "Explora los eventos y servicios sociales disponibles desde un solo lugar." : role === "EMPLEADO" ? "Gestiona la programación de eventos y servicios sociales desde un solo lugar." : "Supervisa y organiza el módulo de eventos y servicios sociales."}</p>
      <div className={styles.heroActions}><Link href="/eventos">Ir a Eventos<ArrowRight size={18}/></Link><Link href="/perfil" className={styles.secondary}>Mi perfil</Link></div>
    </section>
    <section className={styles.heading}><div><span>Accesos del perfil</span><h2>¿Qué necesitas gestionar?</h2></div><p>Funciones disponibles para tu rol de {role.toLowerCase()}.</p></section>
    <section className={styles.grid}>{items.map(([label, href, description, Icon]) => <Link href={href} key={href} className={styles.module}><span className={styles.icon}><Icon size={23}/></span><span className={styles.moduleBody}><strong>{label}</strong><small>{description}</small></span><ArrowRight className={styles.arrow} size={19}/></Link>)}</section>
  </main>;
}
