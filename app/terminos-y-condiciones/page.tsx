// app/terminos-y-condiciones/page.tsx - Versión Optimizada con SEO y Flags
import { CONSTANTS, generateSEOMetadata, withNoIndex } from '@/lib/seo';
import Link from 'next/link';
import PageSchema from '../components/PageSchema';
import { 
  FileText, 
  AlertCircle, 
  CheckCircle, 
  CreditCard, 
  UserCheck, 
  Ban, 
  RefreshCw, 
  Mail, 
  Scale, 
  ShieldCheck,
  Lock,
  Users,
  Star
} from 'lucide-react';

// ============ KEYWORDS FROM SEO.TS ============
const { BRAND_NAME, DOMAIN } = CONSTANTS;

export const metadata = withNoIndex(generateSEOMetadata(
  `Términos y Condiciones del Servicio`,
  `Términos y condiciones de ${BRAND_NAME}: el servicio, responsabilidades del usuario, pagos sin renovación automática, uso aceptable y garantía de 7 días.`,
  '/terminos-y-condiciones'
));

export default function TermsPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#000000] text-[#F1E8DB]">
      <PageSchema path="/terminos-y-condiciones" name="Términos y Condiciones del Servicio" description={String(metadata.description ?? '')} breadcrumb="Términos y Condiciones" />
      
      {/* ====== HERO SECTION ====== */}
      <section className="relative pt-32 pb-16 overflow-hidden border-b border-white/5">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(202,20,33,0.15),_transparent_50%)] pointer-events-none" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#CA142108_1px,transparent_1px),linear-gradient(to_bottom,#CA142108_1px,transparent_1px)] bg-[size:40px_40px] opacity-25" />
        
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10 flex flex-col items-center justify-center">
          <div className="inline-flex items-center gap-2 bg-[#CA1421] px-4 py-2 rounded-full mb-6 shadow-md">
            <Scale className="w-4 h-4 text-[#F1E8DB]" />
            <span className="text-[#F1E8DB] font-black text-xs uppercase tracking-widest">
              Términos Legales
            </span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-[#F1E8DB] uppercase tracking-tighter leading-none mb-6">
            Términos y <span className="text-[#CA1421]">Condiciones</span>
          </h1>
          <p className="text-lg md:text-xl text-[#F1E8DB]/80 font-bold max-w-2xl mx-auto leading-relaxed">
            Lee las condiciones de uso de <span className="text-[#FFC400]">{BRAND_NAME}</span>. 
            Unas reglas claras y transparentes para que contrates con total confianza.
          </p>
          <p className="text-xs text-[#F1E8DB]/40 mt-4 font-bold uppercase tracking-wider">
            Última actualización: Enero 2026
          </p>
        </div>
      </section>

      {/* ====== MAIN CONTENT ====== */}
      <div className="max-w-4xl mx-auto px-4 py-16 w-full">
        
        {/* Acceptance Box */}
        <div className="bg-[#F1E8DB] border-4 border-[#CA1421] rounded-3xl p-6 md:p-8 mb-12 shadow-xl">
          <div className="flex gap-4 items-start">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 rounded-xl bg-[#CA1421]/10 flex items-center justify-center">
                <FileText className="w-6 h-6 text-[#CA1421]" />
              </div>
            </div>
            <div>
              <p className="text-[#1A1A1D] font-bold text-sm md:text-base leading-relaxed">
                <span className="text-[#CA1421] font-black uppercase tracking-wide block mb-1">Aceptación de los Términos:</span> 
                Al contratar o utilizar nuestro servicio, 
                aceptas estos términos y confirmas tu acuerdo con ellos.
              </p>
            </div>
          </div>
        </div>

        {/* Legal Sections */}
        <div className="space-y-10">
          
          <section>
            <h2 className="text-2xl md:text-3xl font-black text-[#F1E8DB] uppercase tracking-tight mb-4 flex items-center gap-3">
              <span className="w-2 h-7 bg-[#CA1421] rounded-full inline-block" />
              Descripción del Servicio
            </h2>
            <p className="text-[#F1E8DB]/80 text-base font-medium leading-relaxed">
              {BRAND_NAME} ofrece un servicio de televisión por internet (IPTV) 
              que incluye canales en directo y contenido bajo demanda (VOD). 
              Al contratar, accedes a contenido premium exclusivamente para uso personal.
            </p>
          </section>

          <section>
            <h2 className="text-2xl md:text-3xl font-black text-[#F1E8DB] uppercase tracking-tight mb-4 flex items-center gap-3">
              <span className="w-2 h-7 bg-[#CA1421] rounded-full inline-block" />
              Responsabilidades del Usuario
            </h2>
            <p className="text-[#F1E8DB]/80 text-base font-medium leading-relaxed mb-4">
              Al usar el servicio, garantizas que:
            </p>
            <ul className="space-y-3 mb-6">
              {[
                'Eres mayor de 18 años y tienes capacidad legal para contratar el servicio.',
                'Proporcionas datos correctos al realizar la compra.',
                'Mantienes confidenciales tus credenciales de acceso.',
                'No usas el servicio para retransmisiones comerciales.',
                'Tienes una conexión de al menos 25 Mbps para ver contenido en 4K.'
              ].map((item, idx) => (
                <li key={idx} className="flex items-start gap-3 text-[#F1E8DB]/80 font-bold text-sm md:text-base">
                  <CheckCircle className="w-5 h-5 text-[#CA1421] flex-shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="bg-[#F1E8DB] border-4 border-[#CA1421] rounded-3xl p-6 my-6 shadow-xl">
              <div className="flex gap-4 items-start">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 rounded-xl bg-[#CA1421]/10 flex items-center justify-center">
                    <UserCheck className="w-5 h-5 text-[#CA1421]" />
                  </div>
                </div>
                <div>
                  <p className="text-[#1A1A1D] text-sm font-bold leading-relaxed">
                    <span className="text-[#CA1421] font-black uppercase tracking-wide block mb-0.5">Seguridad de la Cuenta:</span> 
                    Eres responsable de tu cuenta. 
                    No nos hacemos responsables de usos no autorizados.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl md:text-3xl font-black text-[#F1E8DB] uppercase tracking-tight mb-4 flex items-center gap-3">
              <span className="w-2 h-7 bg-[#CA1421] rounded-full inline-block" />
              Planes, Precios y Pagos
            </h2>
            <p className="text-[#F1E8DB]/80 text-base font-medium leading-relaxed mb-4">
              Los planes y precios vigentes están en nuestra página de planes. 
              Al contratar, aceptas:
            </p>
            <ul className="space-y-3 mb-6">
              {[
                'Pagos por adelantado mediante métodos seguros.',
                'Sin renovación automática (tú decides cuándo renovar).',
                'Activación inmediata tras la confirmación del pago.',
                'Los precios incluyen todos los impuestos aplicables.'
              ].map((item, idx) => (
                <li key={idx} className="flex items-start gap-3 text-[#F1E8DB]/80 font-bold text-sm md:text-base">
                  <CheckCircle className="w-5 h-5 text-[#CA1421] flex-shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="bg-[#F1E8DB] border-4 border-green-600 rounded-3xl p-6 my-6 shadow-xl">
              <div className="flex gap-4 items-start">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 rounded-xl bg-green-600/10 flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-green-600" />
                  </div>
                </div>
                <div>
                  <p className="text-[#1A1A1D] text-sm font-bold leading-relaxed">
                    <span className="text-green-600 font-black uppercase tracking-wide block mb-0.5">Pago Seguro:</span> 
                    Todas las transacciones usan cifrado SSL de 256 bits.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl md:text-3xl font-black text-[#F1E8DB] uppercase tracking-tight mb-4 flex items-center gap-3">
              <span className="w-2 h-7 bg-[#CA1421] rounded-full inline-block" />
              Uso Aceptable
            </h2>
            <p className="text-[#F1E8DB]/80 text-base font-medium leading-relaxed mb-4">
              Queda prohibido el uso indebido del servicio, en particular:
            </p>
            <ul className="space-y-3 mb-6">
              {[
                'Revender o retransmitir las líneas contratadas.',
                'Reproducir en más dispositivos simultáneos de los que permite tu plan.',
                'Intentar acceder sin autorización a los servidores o sobrecargarlos.',
                'Descargar o redistribuir contenido del servicio.',
                'Cualquier uso ilegal del servicio según la ley aplicable.'
              ].map((item, idx) => (
                <li key={idx} className="flex items-start gap-3 text-[#F1E8DB]/80 font-bold text-sm md:text-base">
                  <Ban className="w-5 h-5 text-[#CA1421] flex-shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="bg-[#F1E8DB] border-4 border-[#CA1421] rounded-3xl p-6 my-6 shadow-xl">
              <div className="flex gap-4 items-start">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 rounded-xl bg-[#CA1421]/10 flex items-center justify-center">
                    <AlertCircle className="w-6 h-6 text-[#CA1421]" />
                  </div>
                </div>
                <div>
                  <p className="text-[#1A1A1D] text-sm font-bold leading-relaxed">
                    <span className="text-[#CA1421] font-black uppercase tracking-wide block mb-0.5">Consecuencias del Uso Indebido:</span> 
                    Podemos bloquear cuentas sin reembolso por incumplimiento de estos términos.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl md:text-3xl font-black text-[#F1E8DB] uppercase tracking-tight mb-4 flex items-center gap-3">
              <span className="w-2 h-7 bg-[#CA1421] rounded-full inline-block" />
              Garantía de 7 Días
            </h2>
            <p className="text-[#F1E8DB]/80 text-base font-medium leading-relaxed mb-4">
              Ofrecemos una garantía de satisfacción de 7 días. 
              Si el servicio no cumple tus expectativas, 
              puedes solicitar el reembolso dentro de los 7 días siguientes a la compra.
            </p>
          </section>

          <section>
            <h2 className="text-2xl md:text-3xl font-black text-[#F1E8DB] uppercase tracking-tight mb-4 flex items-center gap-3">
              <span className="w-2 h-7 bg-[#CA1421] rounded-full inline-block" />
              Disponibilidad del Servicio
            </h2>
            <p className="text-[#F1E8DB]/80 text-base font-medium leading-relaxed mb-4">
              Garantizamos un 99,9&nbsp;% de disponibilidad, 
              aunque el servicio puede tener mantenimientos programados. 
              Al contratar, aceptas que la oferta de canales puede cambiar.
            </p>
            <ul className="space-y-3 mb-6">
              {[
                'Actualización de las listas para mejorar la calidad.',
                'Mantenimiento programado fuera de las horas de mayor audiencia.',
                'Cambios de precio aplicables solo a nuevos planes.'
              ].map((item, idx) => (
                <li key={idx} className="flex items-start gap-3 text-[#F1E8DB]/80 font-bold text-sm md:text-base">
                  <RefreshCw className="w-5 h-5 text-[#CA1421] flex-shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-2xl md:text-3xl font-black text-[#F1E8DB] uppercase tracking-tight mb-4 flex items-center gap-3">
              <span className="w-2 h-7 bg-[#CA1421] rounded-full inline-block" />
              Propiedad Intelectual y Responsabilidad
            </h2>
            <p className="text-[#F1E8DB]/80 text-base font-medium leading-relaxed">
              Todos los derechos sobre la marca y el sitio web son propiedad de {BRAND_NAME}. 
              No nos hacemos responsables de daños indirectos. 
              Al contratar, aceptas estos términos.
            </p>
          </section>

          <section>
            <h2 className="text-2xl md:text-3xl font-black text-[#F1E8DB] uppercase tracking-tight mb-4 flex items-center gap-3">
              <span className="w-2 h-7 bg-[#CA1421] rounded-full inline-block" />
              Contacto
            </h2>
            <p className="text-[#F1E8DB]/80 text-base font-medium leading-relaxed mb-4">
              Para consultas sobre estos términos o sobre el servicio:
            </p>
            <div className="bg-[#F1E8DB] border-4 border-[#CA1421] rounded-3xl p-6 my-6 text-center shadow-xl">
              <Mail className="w-8 h-8 text-[#CA1421] mx-auto mb-2" />
              <p className="text-xs uppercase font-black text-[#1A1A1D]/60 tracking-widest mb-1">Departamento Legal de {BRAND_NAME}</p>
              <a 
                href={`mailto:legal@${DOMAIN}`} 
                className="text-[#1A1A1D] font-black text-xl md:text-2xl hover:text-[#CA1421] transition-colors"
              >
                legal@{DOMAIN}
              </a>
            </div>
          </section>
        </div>

        {/* Trust Badges */}
        <div className="mt-16 pt-8 border-t border-white/10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 rounded-xl bg-[#CA1421]/10 flex items-center justify-center mx-auto mb-3">
                <ShieldCheck className="w-6 h-6 text-[#CA1421]" />
              </div>
              <p className="text-[#F1E8DB]/60 text-xs font-bold uppercase tracking-widest">Transparencia</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 rounded-xl bg-[#CA1421]/10 flex items-center justify-center mx-auto mb-3">
                <Lock className="w-6 h-6 text-[#CA1421]" />
              </div>
              <p className="text-[#F1E8DB]/60 text-xs font-bold uppercase tracking-widest">Pago Seguro</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 rounded-xl bg-[#CA1421]/10 flex items-center justify-center mx-auto mb-3">
                <Users className="w-6 h-6 text-[#CA1421]" />
              </div>
              <p className="text-[#F1E8DB]/60 text-xs font-bold uppercase tracking-widest">Clientes Satisfechos</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 rounded-xl bg-[#CA1421]/10 flex items-center justify-center mx-auto mb-3">
                <Star className="w-6 h-6 text-[#CA1421]" />
              </div>
              <p className="text-[#F1E8DB]/60 text-xs font-bold uppercase tracking-widest">Confianza Total</p>
            </div>
          </div>
        </div>

        {/* Back Link */}
        <div className="mt-16 pt-8 border-t border-white/10 text-center">
          <Link href="/" className="inline-flex items-center gap-2 text-[#CA1421] hover:text-[#F1E8DB] transition-colors font-black text-xs uppercase tracking-widest">
            ← Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}