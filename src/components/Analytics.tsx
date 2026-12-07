'use client';
// Google Analytics 4 behind a consent banner. The Wix site used the same measurement ID (G-4ZJQBWYN5M).
//
// - Nothing from Google loads until the visitor accepts: no script, no cookies, no cookieless pings.
//   EU law (GDPR, and Law 506/2004 in Romania) needs consent before analytics cookies.
// - Advertising signals stay denied; the banner only asks about analytics.
// - The choice is kept for 12 months, then the banner asks again. "Cookie settings" in the footer reopens it.
// - It runs only on the hosts in Site settings → Analytics (pantopix.ro by default), so local
//   development, github.io previews and the Tina editor preview don't count as visits.
import { useEffect, useState } from 'react';

const KEY = 'px-consent';
const MAX_AGE = 365 * 24 * 3600 * 1000;
export const OPEN_EVENT = 'px:cookie-settings';

type Choice = 'granted' | 'denied';

function readChoice(): Choice | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (v && (v.choice === 'granted' || v.choice === 'denied') && Date.now() - v.at < MAX_AGE) return v.choice;
  } catch {}
  return null;
}
function saveChoice(choice: Choice) {
  try { localStorage.setItem(KEY, JSON.stringify({ choice, at: Date.now() })); } catch {}
}

declare global { interface Window { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void } }

let loaded = false;
function loadGa(id: string) {
  (window as any)['ga-disable-' + id] = false;
  if (loaded) return;
  loaded = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer!.push(arguments); };
  window.gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
  window.gtag('js', new Date());
  window.gtag('config', id);
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
  document.head.appendChild(s);
}

// After a withdrawal: stop measuring on this page and remove the cookies GA already set.
// ga-disable-<ID> is Google's opt-out switch: gtag sends nothing more, not even a consent ping.
function stopGa(id: string) {
  (window as any)['ga-disable-' + id] = true;
  const host = location.hostname;
  const domains = ['', host, '.' + host, '.' + host.split('.').slice(-2).join('.')];
  for (const c of document.cookie.split(';')) {
    const name = c.split('=')[0].trim();
    if (name === '_ga' || name.startsWith('_ga_')) {
      for (const d of domains) document.cookie = `${name}=; Max-Age=0; path=/${d ? '; domain=' + d : ''}`;
    }
  }
}

function hostAllowed(hosts: string[]) {
  const h = location.hostname;
  return hosts.some((x) => h === x || h.endsWith('.' + x));
}

export default function Analytics({ id, hosts }: { id?: string | null; hosts?: (string | null)[] | null }) {
  const [open, setOpen] = useState(false);
  const allowed = (hosts ?? []).filter(Boolean) as string[];

  useEffect(() => {
    if (!id || !allowed.length || window.top !== window.self || !hostAllowed(allowed)) return;
    const choice = readChoice();
    if (choice === 'granted') loadGa(id);
    if (!choice) setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, reopen);
    return () => window.removeEventListener(OPEN_EVENT, reopen);
  }, [id, allowed.join(',')]);

  if (!open || !id) return null;
  const decide = (choice: Choice) => {
    saveChoice(choice);
    setOpen(false);
    if (choice === 'granted') loadGa(id);
    else stopGa(id);
  };
  return (
    <div className="consent" role="dialog" aria-labelledby="consent-h" aria-describedby="consent-p">
      <p id="consent-h" className="consent-title">Cookies for statistics?</p>
      <p id="consent-p">
        With your OK we use Google Analytics to count visits and see which pages help. It sets cookies and sends
        usage data to Google. Without it the site works the same. <a href="/privacy/">Privacy policy</a>
      </p>
      <div className="consent-actions">
        <button type="button" className="btn primary" onClick={() => decide('granted')}>Accept</button>
        <button type="button" className="btn outline" onClick={() => decide('denied')}>Decline</button>
      </div>
    </div>
  );
}
