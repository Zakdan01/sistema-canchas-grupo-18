'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  Clock3,
  MapPin,
  Menu,
  Pause,
  Play,
  Trophy,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { CanchasService, EventosService, type CanchaApi, type EventoPublicoApi } from '../../services/api';
import styles from './LandingPage.module.css';

const slides = [
  {
    sport: 'Fútbol',
    image: '/canchas/futbol.webp',
    alt: 'Cancha de fútbol con césped sintético al atardecer',
    eyebrow: 'Tu próximo partido empieza aquí',
    title: 'Encuentra la cancha para tu próximo juego.',
    description: 'Explora los espacios disponibles y organiza tu partido en pocos pasos.',
  },
  {
    sport: 'Básquetbol',
    image: '/canchas/basquetbol.webp',
    alt: 'Cancha cubierta de básquetbol con piso de madera',
    eyebrow: 'El juego se disfruta en equipo',
    title: 'Un buen encuentro merece un gran espacio.',
    description: 'Consulta superficies, precios y canchas disponibles antes de reservar.',
  },
  {
    sport: 'Vóleibol',
    image: '/canchas/voleibol.webp',
    alt: 'Cancha de vóleibol preparada para un partido',
    eyebrow: 'Arma tu equipo y ven a jugar',
    title: 'Hay un lugar listo para cada partido.',
    description: 'Revisa las opciones disponibles y continúa con tu cuenta de usuario.',
  },
];

function imagenDeCancha(tipo: unknown) {
  if (typeof tipo !== 'string' || !tipo.trim()) return '/canchas/futbol.webp';
  const tipoNormalizado = tipo
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  if (tipoNormalizado.includes('basquet')) return '/canchas/basquetbol.webp';
  if (tipoNormalizado.includes('volei') || tipoNormalizado.includes('voleibol')) {
    return '/canchas/voleibol.webp';
  }
  return '/canchas/futbol.webp';
}

function precioPorHora(precio: unknown) {
  const valor = Number(precio);
  const seguro = Number.isFinite(valor) ? valor : 0;
  return `Bs ${seguro.toLocaleString('es-BO', { maximumFractionDigits: 2 })}`;
}

function formatearFechaCorta(fecha?: string) {
  if (!fecha) return 'Por confirmar';
  const partes = fecha.slice(0, 10).split('-');
  if (partes.length !== 3) return fecha;
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function formatearHora(hora?: string) {
  return hora ? hora.slice(0, 5) : '--:--';
}

function etiquetaEstadoEvento(estado?: string) {
  if (estado === 'EN_CURSO') return 'En curso';
  if (estado === 'FINALIZADO') return 'Finalizado';
  return 'Programado';
}

export default function LandingPage() {
  const [slideActual, setSlideActual] = useState(0);
  const [rotacionActiva, setRotacionActiva] = useState(true);
  const [punteroSobreCarrusel, setPunteroSobreCarrusel] = useState(false);
  const [movimientoReducido, setMovimientoReducido] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [tieneSesion, setTieneSesion] = useState(false);
  const [pestanaActiva, setPestanaActiva] = useState<'eventos' | 'canchas'>('eventos');
  const [canchas, setCanchas] = useState<CanchaApi[]>([]);
  const [estadoCanchas, setEstadoCanchas] = useState<'cargando' | 'listas' | 'vacias' | 'error'>('cargando');
  const [eventos, setEventos] = useState<EventoPublicoApi[]>([]);
  const [estadoEventos, setEstadoEventos] = useState<'cargando' | 'listos' | 'vacios' | 'error'>('cargando');
  const [bannerEventoActual, setBannerEventoActual] = useState(0);

  useEffect(() => {
    const preferencia = window.matchMedia('(prefers-reduced-motion: reduce)');
    const actualizarPreferencia = () => {
      setMovimientoReducido(preferencia.matches);
      if (preferencia.matches) setRotacionActiva(false);
    };
    actualizarPreferencia();
    preferencia.addEventListener('change', actualizarPreferencia);

    const token = window.localStorage.getItem('access_token') ?? window.localStorage.getItem('token');
    setTieneSesion(Boolean(token));

    let activo = true;
    CanchasService.getPublicas()
      .then((resultado) => {
        if (!activo) return;
        setCanchas(resultado);
        setEstadoCanchas(resultado.length > 0 ? 'listas' : 'vacias');
      })
      .catch(() => {
        if (activo) setEstadoCanchas('error');
      });

    EventosService.getPublicos()
      .then((resultado) => {
        if (!activo) return;
        setEventos(resultado);
        setBannerEventoActual(0);
        setEstadoEventos(resultado.length > 0 ? 'listos' : 'vacios');
      })
      .catch(() => {
        if (activo) setEstadoEventos('error');
      });

    return () => {
      activo = false;
      preferencia.removeEventListener('change', actualizarPreferencia);
    };
  }, []);

  useEffect(() => {
    if (!rotacionActiva || punteroSobreCarrusel || movimientoReducido) return;
    const temporizador = window.setInterval(() => {
      setSlideActual((actual) => (actual + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(temporizador);
  }, [rotacionActiva, punteroSobreCarrusel, movimientoReducido]);

  function cambiarSlide(direccion: -1 | 1) {
    setSlideActual((actual) => (actual + direccion + slides.length) % slides.length);
  }

  function cerrarMenu() {
    setMenuAbierto(false);
  }

  const slide = slides[slideActual];
  const enlaceCuenta = tieneSesion ? '/portal' : '/login';

  return (
    <div className={styles.page}>
      <a className={styles.skipLink} href="#contenido">Saltar al contenido</a>

      <header className={styles.header}>
        <div className={styles.navInner}>
          <Link className={styles.brand} href="/" aria-label="CourtFlow, inicio" onClick={cerrarMenu}>
            <span className={styles.brandMark} aria-hidden="true">CF</span>
            <span className={styles.brandText}>CourtFlow<span>Canchas deportivas</span></span>
          </Link>

          <button
            className={styles.menuToggle}
            type="button"
            aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={menuAbierto}
            aria-controls="navegacion-principal"
            onClick={() => setMenuAbierto((abierto) => !abierto)}
          >
            {menuAbierto ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>

          <nav id="navegacion-principal" className={`${styles.navLinks} ${menuAbierto ? styles.navLinksOpen : ''}`} aria-label="Navegación principal">
            <a href="#cartelera" onClick={() => { setPestanaActiva('eventos'); cerrarMenu(); }}>Eventos</a>
            <a href="#cartelera" onClick={() => { setPestanaActiva('canchas'); cerrarMenu(); }}>Canchas</a>
            <a href="#como-funciona" onClick={cerrarMenu}>Cómo funciona</a>
            <Link href={enlaceCuenta} className={styles.navLogin} onClick={cerrarMenu}>
              {tieneSesion ? 'Mi portal' : 'Iniciar sesión'}
            </Link>
            {!tieneSesion && (
              <Link href="/registro" className={styles.navRegister} onClick={cerrarMenu}>
                Crear cuenta <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main id="contenido">
        <section
          className={styles.hero}
          aria-label="Presentación de las canchas"
          aria-roledescription="carrusel"
          onMouseEnter={() => setPunteroSobreCarrusel(true)}
          onMouseLeave={() => setPunteroSobreCarrusel(false)}
          onFocusCapture={() => setRotacionActiva(false)}
        >
          <Image
            key={slide.image}
            className={`${styles.heroImage} ${slide.sport === 'Fútbol' ? styles.heroImageFootball : slide.sport === 'Básquetbol' ? styles.heroImageBasketball : ''}`}
            src={slide.image}
            alt={slide.alt}
            fill
            priority={slideActual === 0}
            sizes="(max-width: 760px) 100vw, 1180px"
          />
          <div className={styles.heroShade} aria-hidden="true" />

          <div className={styles.heroContent}>
            <span className={styles.heroEyebrow}><span />{slide.eyebrow}</span>
            <p className={styles.heroSport}>{slide.sport}</p>
            <h1>{slide.title}</h1>
            <p className={styles.heroDescription}>{slide.description}</p>
            <div className={styles.heroActions}>
              <a className={styles.primaryAction} href="#cartelera" onClick={() => setPestanaActiva('eventos')}>
                Ver eventos <ArrowRight size={18} aria-hidden="true" />
              </a>
              {!tieneSesion && <Link className={styles.secondaryAction} href="/registro">Crear cuenta</Link>}
            </div>
          </div>

          <div className={styles.carouselControls}>
            <span className={styles.slideCounter} aria-hidden="true">0{slideActual + 1}<span> / 0{slides.length}</span></span>
            <button className={styles.carouselButton} type="button" aria-label="Imagen anterior" onClick={() => cambiarSlide(-1)}>
              <ArrowLeft size={19} aria-hidden="true" />
            </button>
            <button className={styles.carouselButton} type="button" aria-label="Imagen siguiente" onClick={() => cambiarSlide(1)}>
              <ArrowRight size={19} aria-hidden="true" />
            </button>
            <button
              className={styles.carouselButton}
              type="button"
              aria-label={rotacionActiva ? 'Pausar carrusel' : 'Reanudar carrusel'}
              aria-pressed={!rotacionActiva}
              onClick={() => setRotacionActiva((activa) => !activa)}
            >
              {rotacionActiva ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
            </button>
          </div>
          <div className={styles.carouselDots} role="group" aria-label="Elegir imagen de portada">
            {slides.map((item, index) => (
              <button
                key={item.sport}
                className={`${styles.carouselDot} ${index === slideActual ? styles.carouselDotActive : ''}`}
                type="button"
                aria-label={`Mostrar imagen de ${item.sport}`}
                aria-current={index === slideActual ? 'true' : undefined}
                onClick={() => setSlideActual(index)}
              />
            ))}
          </div>
        </section>

        <section className={styles.benefits} aria-label="Ventajas del sistema">
          <div className={styles.benefitItem}>
            <span className={styles.benefitIcon}><CalendarDays size={20} aria-hidden="true" /></span>
            <span><strong>Consulta disponibilidad</strong><small>Revisa las canchas habilitadas</small></span>
          </div>
          <span className={styles.benefitDivider} aria-hidden="true" />
          <div className={styles.benefitItem}>
            <span className={styles.benefitIcon}><Clock3 size={20} aria-hidden="true" /></span>
            <span><strong>Elige tu horario</strong><small>Continúa con tu cuenta de usuario</small></span>
          </div>
          <span className={styles.benefitDivider} aria-hidden="true" />
          <div className={styles.benefitItem}>
            <span className={styles.benefitIcon}><Check size={20} aria-hidden="true" /></span>
            <span><strong>Organiza el partido</strong><small>Consulta precios antes de reservar</small></span>
          </div>
        </section>

        <section id="cartelera" className={styles.courtsSection}>
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.sectionKicker}>
                {pestanaActiva === 'eventos' ? 'Eventos y servicios sociales' : 'Espacios deportivos'}
              </p>
              <h2>
                {pestanaActiva === 'eventos' ? 'Cartelera de eventos' : 'Conoce nuestras canchas'}
              </h2>
              <p className={styles.sectionIntro}>
                {pestanaActiva === 'eventos'
                  ? 'Consulta los próximos eventos, torneos y actividades sociales sin necesidad de iniciar sesión.'
                  : 'Información cargada desde el módulo de gestión de canchas.'}
              </p>
            </div>
            <div className={styles.showcaseControls}>
              <div className={styles.tabBar} role="tablist" aria-label="Explorar eventos o canchas">
                <button
                  type="button"
                  role="tab"
                  aria-selected={pestanaActiva === 'eventos'}
                  className={`${styles.tabButton} ${pestanaActiva === 'eventos' ? styles.tabButtonActive : ''}`}
                  onClick={() => setPestanaActiva('eventos')}
                >
                  <Trophy size={16} aria-hidden="true" />
                  Eventos
                  {estadoEventos === 'listos' && <span className={styles.tabCount}>{eventos.length}</span>}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={pestanaActiva === 'canchas'}
                  className={`${styles.tabButton} ${pestanaActiva === 'canchas' ? styles.tabButtonActive : ''}`}
                  onClick={() => setPestanaActiva('canchas')}
                >
                  Canchas
                </button>
              </div>
              <Link className={styles.textLink} href={tieneSesion ? '/eventos' : enlaceCuenta}>
                {tieneSesion ? 'Gestionar eventos' : 'Iniciar sesión'} <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>

          {pestanaActiva === 'eventos' && (
            <div role="tabpanel" aria-label="Eventos y servicios sociales">
              {estadoEventos === 'cargando' && (
                <div className={styles.eventBannerSkeleton} aria-label="Cargando eventos" />
              )}
              {estadoEventos === 'error' && (
                <p className={styles.emptyState} role="alert">
                  No se pudieron cargar los eventos en este momento. Inténtalo nuevamente cuando el sistema esté disponible.
                </p>
              )}
              {estadoEventos === 'vacios' && (
                <div className={styles.eventBannerEmpty} role="status">
                  <Trophy size={28} aria-hidden="true" />
                  <div>
                    <strong>Por el momento no hay eventos programados</strong>
                    <p>Cuando se publiquen nuevas actividades o torneos, aparecerán destacados en este banner.</p>
                  </div>
                </div>
              )}
              {estadoEventos === 'listos' && eventos.length > 0 && (() => {
                const indiceSeguro = bannerEventoActual % eventos.length;
                const eventoDestacado = eventos[indiceSeguro];
                const nombresCanchas = (eventoDestacado.canchas ?? [])
                  .map((c) => c.nombreCancha)
                  .filter(Boolean);

                return (
                  <div className={styles.eventsShowcase}>
                    <article className={styles.eventBanner} aria-live="polite">
                      <div className={styles.eventBannerBody}>
                        <div className={styles.eventBannerBadges}>
                          <span className={styles.eventTypeBadge}>
                            {eventoDestacado.tipoEvento || 'Evento'}
                          </span>
                          <span className={styles.eventStatusBadge}>
                            <span />
                            {etiquetaEstadoEvento(eventoDestacado.estado)}
                          </span>
                        </div>

                        <h3>{eventoDestacado.nombre || 'Evento sin título'}</h3>
                        <p className={styles.eventBannerDescription}>
                          {eventoDestacado.descripcion || 'Actividad abierta registrada en el sistema de Eventos y Servicios Sociales.'}
                        </p>

                        <div className={styles.eventBannerMeta}>
                          <span>
                            <CalendarDays size={16} aria-hidden="true" />
                            {formatearFechaCorta(eventoDestacado.fechaInicio)}
                            {eventoDestacado.fechaFin && eventoDestacado.fechaFin !== eventoDestacado.fechaInicio
                              ? ` al ${formatearFechaCorta(eventoDestacado.fechaFin)}`
                              : ''}
                          </span>
                          <span>
                            <Clock3 size={16} aria-hidden="true" />
                            {formatearHora(eventoDestacado.horaInicio)} – {formatearHora(eventoDestacado.horaFin)}
                          </span>
                          {nombresCanchas.length > 0 && (
                            <span>
                              <MapPin size={16} aria-hidden="true" />
                              {nombresCanchas.join(', ')}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className={styles.eventBannerAside}>
                        <Link className={styles.eventBannerCta} href={tieneSesion ? '/eventos' : '/login'}>
                          {tieneSesion ? 'Abrir módulo de eventos' : 'Iniciar sesión para gestionar'}
                          <ArrowUpRight size={17} aria-hidden="true" />
                        </Link>

                        {eventos.length > 1 && (
                          <div className={styles.eventBannerControls}>
                            <span className={styles.eventBannerCounter}>
                              {String(indiceSeguro + 1).padStart(2, '0')} / {String(eventos.length).padStart(2, '0')}
                            </span>
                            <button
                              type="button"
                              className={styles.eventBannerButton}
                              aria-label="Evento anterior"
                              onClick={() => setBannerEventoActual((actual) => (actual - 1 + eventos.length) % eventos.length)}
                            >
                              <ArrowLeft size={17} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className={styles.eventBannerButton}
                              aria-label="Siguiente evento"
                              onClick={() => setBannerEventoActual((actual) => (actual + 1) % eventos.length)}
                            >
                              <ArrowRight size={17} aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </div>
                    </article>

                    {eventos.length > 1 && (
                      <div className={styles.eventStrip} aria-label="Más eventos">
                        {eventos.map((ev, idx) => (
                          <button
                            key={ev.id_evento}
                            type="button"
                            className={`${styles.eventMiniCard} ${idx === indiceSeguro ? styles.eventMiniCardActive : ''}`}
                            onClick={() => setBannerEventoActual(idx)}
                          >
                            <span className={styles.eventMiniType}>{ev.tipoEvento || 'Evento'}</span>
                            <strong>{ev.nombre || 'Evento'}</strong>
                            <small>
                              {formatearFechaCorta(ev.fechaInicio)} · {formatearHora(ev.horaInicio)}
                            </small>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          )}

          {pestanaActiva === 'canchas' && (
            <div role="tabpanel" aria-label="Espacios disponibles">
              {estadoCanchas === 'cargando' && (
                <div className={styles.loadingGrid} aria-label="Cargando canchas">
                  {slides.map((item) => <div className={styles.loadingCard} key={item.sport} />)}
                </div>
              )}
              {estadoCanchas === 'error' && (
                <p className={styles.emptyState} role="alert">No se pudieron cargar las canchas ahora. Inténtalo nuevamente cuando el sistema esté disponible.</p>
              )}
              {estadoCanchas === 'vacias' && (
                <p className={styles.emptyState} role="status">Por el momento no hay canchas disponibles para mostrar.</p>
              )}
              {estadoCanchas === 'listas' && (
                <div className={styles.courtGrid}>
                  {canchas.map((cancha) => (
                    <article className={styles.courtCard} key={cancha.cod_cancha}>
                      <div className={styles.courtImageWrap}>
                        <Image
                          className={styles.courtImage}
                          src={cancha.imagen_url || imagenDeCancha(cancha.tipo)}
                          alt={`Vista de una cancha de ${cancha.tipo || 'deporte'}`}
                          fill
                          sizes="(max-width: 680px) 100vw, (max-width: 1000px) 50vw, 360px"
                        />
                        <span className={styles.courtType}>{cancha.tipo || '—'}</span>
                      </div>
                      <div className={styles.courtInfo}>
                        <div className={styles.courtTitleRow}>
                          <div>
                            <h3>{cancha.nombre || 'Cancha sin nombre'}</h3>
                            <p>{cancha.superficie ? `Superficie: ${cancha.superficie}` : 'Espacio deportivo disponible'}</p>
                          </div>
                          <span className={styles.available}><span />Disponible</span>
                        </div>
                        <div className={styles.courtFooter}>
                          <p><strong>{precioPorHora(cancha.precio_hora)}</strong><span> / hora</span></p>
                          <Link href={enlaceCuenta} aria-label={`${tieneSesion ? 'Ir a mi portal' : 'Iniciar sesión'} para ${cancha.nombre || 'cancha'}`}>
                            Continuar <ArrowUpRight size={16} aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        <section id="como-funciona" className={styles.howSection}>
          <div className={styles.howCopy}>
            <p className={styles.sectionKicker}>Fácil de usar</p>
            <h2>Tu siguiente partido está a pocos pasos.</h2>
            <p>Consulta las opciones disponibles y continúa desde la misma cuenta del sistema para gestionar tu reserva.</p>
            <Link className={styles.howAction} href={enlaceCuenta}>
              {tieneSesion ? 'Abrir mi portal' : 'Entrar o crear una cuenta'} <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
          <ol className={styles.steps}>
            <li><span>01</span><div><strong>Explora</strong><p>Compara tipo de cancha, superficie y precio.</p></div></li>
            <li><span>02</span><div><strong>Accede con tu cuenta</strong><p>Usa el mismo usuario del sistema de gestión.</p></div></li>
            <li><span>03</span><div><strong>Continúa con tu reserva</strong><p>Selecciona la cancha y consulta sus horarios.</p></div></li>
          </ol>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <Link className={styles.brand} href="/" aria-label="CourtFlow, inicio">
            <span className={styles.brandMark} aria-hidden="true">CF</span>
            <span className={styles.brandText}>CourtFlow<span>Canchas deportivas</span></span>
          </Link>
          <p>Encuentra un espacio, reúne a tu equipo y juega.</p>
          <span className={styles.footerCopy}>Sistema de Gestión de Canchas Deportivas</span>
        </div>
      </footer>
    </div>
  );
}
