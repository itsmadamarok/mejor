// Server Component (Phase 2): no client state here, so the footer and its
// channel-category links are no longer shipped as JavaScript on every page.
import { useId } from 'react';
import Link from "next/link";
import Image from "next/image";
import { CONSTANTS } from "@/lib/seo";
import { channelsData } from "@/lib/canales-data";
import FooterShare from "./FooterShare";

// Lightweight Circular Flags (ES, MX, AR, CO, CL)
const FlagES = () => {
  const cid = useId();
  return (
  <svg className="w-5 h-5 rounded-full shadow-md shrink-0 border border-white/20" viewBox="0 0 32 32">
    <clipPath id={cid}><circle cx="16" cy="16" r="16" /></clipPath>
    <g clipPath={`url(#${cid})`}>
      <path fill="#AA151B" d="M0 0h32v32H0z" />
      <path fill="#F1BF00" d="M0 8h32v16H0z" />
    </g>
  </svg>
  );
};

const FlagMX = () => {
  const cid = useId();
  return (
  <svg className="w-5 h-5 rounded-full shadow-md shrink-0 border border-white/20" viewBox="0 0 32 32">
    <clipPath id={cid}><circle cx="16" cy="16" r="16" /></clipPath>
    <g clipPath={`url(#${cid})`}>
      <path fill="#006341" d="M0 0h10.7v32H0z" />
      <path fill="#FFF" d="M10.7 0h10.6v32H10.7z" />
      <path fill="#CE1126" d="M21.3 0H32v32H21.3z" />
    </g>
  </svg>
  );
};

const FlagAR = () => {
  const cid = useId();
  return (
  <svg className="w-5 h-5 rounded-full shadow-md shrink-0 border border-white/20" viewBox="0 0 32 32">
    <clipPath id={cid}><circle cx="16" cy="16" r="16" /></clipPath>
    <g clipPath={`url(#${cid})`}>
      <path fill="#75AADB" d="M0 0h32v32H0z" />
      <path fill="#FFF" d="M0 10.7h32v10.6H0z" />
    </g>
  </svg>
  );
};

const FlagCO = () => {
  const cid = useId();
  return (
  <svg className="w-5 h-5 rounded-full shadow-md shrink-0 border border-white/20" viewBox="0 0 32 32">
    <clipPath id={cid}><circle cx="16" cy="16" r="16" /></clipPath>
    <g clipPath={`url(#${cid})`}>
      <path fill="#FCD116" d="M0 0h32v16H0z" />
      <path fill="#003893" d="M0 16h32v8H0z" />
      <path fill="#CE1126" d="M0 24h32v8H0z" />
    </g>
  </svg>
  );
};

const FlagCL = () => {
  const cid = useId();
  return (
  <svg className="w-5 h-5 rounded-full shadow-md shrink-0 border border-white/20" viewBox="0 0 32 32">
    <clipPath id={cid}><circle cx="16" cy="16" r="16" /></clipPath>
    <g clipPath={`url(#${cid})`}>
      <path fill="#FFF" d="M0 0h32v16H0z" />
      <path fill="#D52B1E" d="M0 16h32v16H0z" />
      <path fill="#0039A6" d="M0 0h12.8v16H0z" />
    </g>
  </svg>
  );
};

const flags = [
  { name: 'España', code: 'ES', component: FlagES },
  { name: 'México', code: 'MX', component: FlagMX },
  { name: 'Argentina', code: 'AR', component: FlagAR },
  { name: 'Colombia', code: 'CO', component: FlagCO },
  { name: 'Chile', code: 'CL', component: FlagCL },
];

export default function Footer() {
  return (
    <footer className="relative bg-[#111113] text-white/70 py-16 px-6 lg:px-12 border-t-4 border-[#CA1421] overflow-hidden min-h-[380px]">
      {/* Structural Accent Line */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#CA1421]/50 to-transparent" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Strict 40% (5 cols) | 20% (2 cols) | 20% (3 cols) | 20% (2 cols) Desktop Distribution */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          
          {/* Brand Column (~40% on Desktop) */}
          <div className="sm:col-span-2 lg:col-span-5 flex flex-col justify-between">
            <div>
              {/* Logo */}
              <Link
                href="/"
                className="flex items-center gap-3 mb-5 group inline-flex"
                aria-label={`${CONSTANTS.BRAND_NAME} - Inicio`}
              >
                <div className="w-auto h-12 flex items-center group-hover:scale-105 transition-transform">
                  <Image
                    src="/img/iptv-logo.webp"
                    alt={`Logotipo de ${CONSTANTS.BRAND_NAME}`}
                    width={180}
                    height={48}
                    className="object-contain h-full w-auto"
                    loading="lazy"
                  />
                </div>
              </Link>

              {/* Description */}
              <p className="text-sm md:text-base font-bold text-white/80 max-w-sm leading-relaxed mb-5">
                Experimenta el futuro de la televisión digital con{" "}
                <span className="text-[#CA1421]">{CONSTANTS.BRAND_NAME}</span>: 
                televisión por internet para España y Latinoamérica con más de 20.000 canales en directo y más de 120.000 películas y series.
              </p>

              {/* FLAGS UNDER LOGO & DESCRIPTION IN ONE LINE */}
              <div className="inline-flex flex-wrap items-center gap-2 sm:gap-3 py-1.5 px-3 mb-6 rounded-2xl sm:rounded-full bg-white/[0.04] border border-white/10 w-fit max-w-full">
                <span className="text-[10px] uppercase font-black tracking-wider text-white/50 shrink-0">
                  Enfoque:
                </span>
                <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                  {flags.map((flag) => {
                    const FlagComp = flag.component;
                    return (
                      <div 
                        key={flag.code} 
                        className="flex items-center gap-1 group cursor-default" 
                        title={flag.name}
                      >
                        <FlagComp />
                        <span className="text-[10px] font-black uppercase text-white group-hover:text-[#FFC400] transition-colors">
                          {flag.code}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Website sharing (Web Share API, copy-link fallback) */}
            <FooterShare />
          </div>

          {/* Navegación (~20% on Desktop) */}
          <div className="lg:col-span-2">
            <p className="text-white font-black mb-5 tracking-widest uppercase text-sm border-b-2 border-[#CA1421] pb-1 inline-block">
              Navegación
            </p>
            <ul className="space-y-3 text-sm font-bold">
              <li>
                <Link href="/" className="text-white/60 hover:text-[#FFC400] transition-colors">
                  Página de Inicio
                </Link>
              </li>
              <li>
                <Link href="/planes" className="text-white/60 hover:text-[#FFC400] transition-colors">
                  Planes y Precios
                </Link>
              </li>
              <li>
                <Link href="/instalacion" className="text-white/60 hover:text-[#FFC400] transition-colors">
                  Guía de Instalación
                </Link>
              </li>
              <li>
                <Link href="/opiniones" className="text-white/60 hover:text-[#FFC400] transition-colors">
                  Reseñas y Opiniones
                </Link>
              </li>
              <li>
                <Link href="/preguntas-frecuentes" className="text-white/60 hover:text-[#FFC400] transition-colors">
                  Preguntas Frecuentes
                </Link>
              </li>
              <li>
                <Link href="/soporte" className="text-white/60 hover:text-[#FFC400] transition-colors">
                  Blog y Tutoriales
                </Link>
              </li>
              <li>
                <Link href="/atencion-al-cliente" className="text-white/60 hover:text-[#FFC400] transition-colors">
                  Atención al Cliente
                </Link>
              </li>
            </ul>
          </div>

          {/* Channel packages (~20% on desktop) */}
          <div className="lg:col-span-3">
            <p className="text-white font-black mb-5 tracking-widest uppercase text-sm border-b-2 border-[#CA1421] pb-1 inline-block">
              Paquetes de Canales
            </p>
            <ul className="space-y-3 text-sm font-bold">
              {channelsData.map((category) => (
                <li key={category.slug}>
                  <Link
                    href={`/canales/${category.slug}`}
                    className="text-white/60 hover:text-[#FFC400] transition-colors block"
                  >
                    {category.name.replace(/\s*\([^)]*\)/g, "")}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal (~20% on desktop) */}
          <div className="lg:col-span-2">
            <p className="text-white font-black mb-5 tracking-widest uppercase text-sm border-b-2 border-[#CA1421] pb-1 inline-block">
              Legal
            </p>
            <ul className="space-y-3 text-sm font-bold">
              <li>
                <Link href="/sobre-nosotros" className="text-white/60 hover:text-[#FFC400] transition-colors">
                  Sobre Nosotros
                </Link>
              </li>
              <li>
                <Link href="/terminos-y-condiciones" className="text-white/60 hover:text-[#FFC400] transition-colors">
                  Términos y Condiciones
                </Link>
              </li>
              <li>
                <Link href="/politica-de-privacidad" className="text-white/60 hover:text-[#FFC400] transition-colors">
                  Política de Privacidad
                </Link>
              </li>
              <li>
                <Link href="/politica-de-garantia" className="text-white/60 hover:text-[#FFC400] transition-colors">
                  Política de Garantía
                </Link>
              </li>
              <li>
                <Link href="/politica-dmca" className="text-white/60 hover:text-[#FFC400] transition-colors">
                  Política DMCA
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar Payment & Copyright */}
      <div className="max-w-7xl mx-auto mt-12 pt-6 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-xs text-white/50 font-bold text-center md:text-left">
          © {new Date().getFullYear()} {CONSTANTS.BRAND_NAME}. Todos los derechos reservados.
        </p>

        <div className="flex items-center gap-3 flex-wrap justify-center">
          {[
            { src: "/img/payment/1.png", alt: "PayPal" },
            { src: "/img/payment/2.png", alt: "Bitcoin y Criptomonedas" },
            { src: "/img/payment/3.png", alt: "Visa" },
            { src: "/img/payment/4.png", alt: "Mastercard" },
          ].map((item) => (
            <div
              key={item.alt}
              className="relative h-9 w-14 flex-shrink-0 rounded-lg border border-white/10 bg-white/[0.03] backdrop-blur-sm flex items-center justify-center hover:border-[#CA1421]/40 hover:bg-[#CA1421]/5 transition-all duration-300"
            >
              <Image
                src={item.src}
                alt={item.alt}
                fill
                className="object-contain p-1 opacity-80 hover:opacity-100 transition-opacity"
                loading="lazy"
                sizes="56px"
              />
            </div>
          ))}
        </div>
      </div>
    </footer>
  );
}