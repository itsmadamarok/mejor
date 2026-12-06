'use client';

// Footer website-sharing buttons (Phase 2, owner-approved).
// The icons are for SHARING the website, not links to social profiles.
// 1. Web Share API when available (native share sheet on mobile).
// 2. Fallback: copy the canonical website URL and show Spanish feedback.
import { useEffect, useRef, useState } from 'react';
import { Facebook, Instagram, Twitter } from 'lucide-react';
import { CONSTANTS } from '@/lib/seo';

const SHARE_URL = CONSTANTS.SITE_URL;
const SHARE_TITLE = CONSTANTS.BRAND_NAME;

type Status = 'idle' | 'copied' | 'error';

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to the legacy method
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

const buttons = [
  { key: 'twitter', label: 'Compartir la web en X (Twitter)', Icon: Twitter },
  { key: 'instagram', label: 'Compartir la web en Instagram', Icon: Instagram },
  { key: 'facebook', label: 'Compartir la web en Facebook', Icon: Facebook },
];

export default function FooterShare() {
  const [status, setStatus] = useState<Status>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const show = (s: Status) => {
    if (timer.current) clearTimeout(timer.current);
    setStatus(s);
    timer.current = setTimeout(() => setStatus('idle'), 3000);
  };

  const handleShare = async () => {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: SHARE_TITLE, url: SHARE_URL });
        return;
      } catch (err) {
        // The user closed the share sheet: nothing else to do.
        if (err instanceof DOMException && err.name === 'AbortError') return;
        // Any other failure: fall back to copying the link.
      }
    }
    show((await copyText(SHARE_URL)) ? 'copied' : 'error');
  };

  return (
    <div className="relative">
      <div className="flex items-center gap-3">
        {buttons.map(({ key, label, Icon }) => (
          <button
            key={key}
            type="button"
            onClick={handleShare}
            aria-label={label}
            title={label}
            className="group w-10 h-10 rounded-full bg-white/[0.03] border border-white/10 flex items-center justify-center hover:bg-[#CA1421] hover:border-[#CA1421] transition-all duration-300 cursor-pointer"
          >
            <Icon className="w-4 h-4 text-white/50 group-hover:text-white transition-colors" aria-hidden="true" />
          </button>
        ))}
      </div>
      <p role="status" aria-live="polite" className="absolute left-0 top-full mt-2 text-xs font-bold text-[#FFC400] max-w-[18rem]">
        {status === 'copied' && '¡Enlace de la web copiado al portapapeles!'}
        {status === 'error' && `No se pudo copiar. Comparte este enlace: ${SHARE_URL}`}
      </p>
    </div>
  );
}
