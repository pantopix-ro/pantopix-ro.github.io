'use client';
// Contact on the homepage: booking a call comes first, a short message second.
// The call button opens cal.com in a dialog. The iframe loads only on that click, so cal.com sees nothing from
// visitors who never ask for it. A plain link opens the same page in a new tab. GitHub Pages has no server, so
// the note posts straight to HubSpot's Forms API (no HubSpot script, no tracking cookie). The name splits into
// first and last name, and the chosen topic heads the message. If the post fails, the form opens the visitor's
// mail program with the text filled in, and says so. A note that reached HubSpot swaps the form for a confirmation
// that names the sender and the address we reply to; focus moves to it, so a screen reader reads it out.
import { FormEvent, useEffect, useRef, useState } from 'react';

function calUrl(link: string, embed: boolean, notes?: string) {
  const u = new URL(link);
  u.searchParams.set('duration', '30');
  if (notes) u.searchParams.set('notes', notes);
  if (embed) { u.searchParams.set('embed', 'true'); u.searchParams.set('theme', 'light'); }
  return u.toString();
}

type HubSpot = { portal: string; form: string };

function hubspotSend(hs: HubSpot, v: (k: string) => string) {
  const [first, ...rest] = v('name').split(/\s+/);
  const topic = v('service');
  const fields = [
    ['firstname', first], ['lastname', rest.join(' ')], ['email', v('email')], ['company', v('company')],
    ['message', (topic ? 'About: ' + topic + '\n\n' : '') + v('message')],
  ].filter(([, value]) => value).map(([name, value]) => ({ objectTypeId: '0-1', name, value }));
  return fetch('https://api-eu1.hsforms.com/submissions/v3/integration/submit/' + hs.portal + '/' + hs.form, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields, context: { pageUri: location.href, pageName: document.title } }),
  });
}

export default function ClassicForm({ email, cal, services, hubspot, title = 'Contact', lead = 'Tell us where your product stands. In 30 minutes we agree on what to look at first, and the audit that follows is free.', tina = {} }: { email: string; cal: string; services: string[]; hubspot?: HubSpot; title?: string; lead?: string; tina?: { title?: string; lead?: string } }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const [src, setSrc] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<{ first: string; email: string } | null>(null);
  const sentH = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (sent) sentH.current?.focus(); }, [sent]);

  const book = () => { setSrc(calUrl(cal, true)); dlg.current?.showModal(); };

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const v = (k: string) => String(f.get(k) || '').trim();
    const bad: string[] = [];
    if (!v('name')) bad.push('name');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('email'))) bad.push('email');
    if (!v('message')) bad.push('message');
    setErr(bad);
    if (bad.length) { setMsg('Please fill in the fields marked in red.'); (form.elements.namedItem(bad[0]) as HTMLElement)?.focus(); return; }
    const body = ['Name: ' + v('name'), 'Email: ' + v('email'), 'Company: ' + v('company'), 'About: ' + (v('service') || 'Not sure yet'), '', v('message')].join('\n');
    const subject = 'Hello from ' + (v('company') || v('name'));
    if (hubspot) {
      setBusy(true); setMsg('Sending…');
      try {
        const r = await hubspotSend(hubspot, v);
        if (r.ok) { form.reset(); setMsg(''); setBusy(false); setSent({ first: v('name').split(/\s+/)[0], email: v('email') }); return; }
      } catch { /* falls through to the mail program */ }
      setBusy(false);
    }
    window.location.href = 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    setMsg('Your email program should open with the message filled in. If nothing happens, write to ' + email + '.');
  }
  const inv = (k: string) => (err.includes(k) ? { 'aria-invalid': true as const } : {});

  return (
    <div className="wx-contact">
      <div className="wx-contact-call">
        <h2 className="wx-title light" id="contact-h" data-tina-field={tina.title}>{title}</h2>
        <p className="lead" data-tina-field={tina.lead}>{lead}</p>
        <button type="button" className="wx-cal" onClick={book} aria-haspopup="dialog">Book a 30-minute call</button>
        <p className="alt">
          <a href={calUrl(cal, false)} target="_blank" rel="noopener">Open the calendar in a new tab</a>
          <span aria-hidden="true"> · </span>
          <a href={'mailto:' + email}>{email}</a>
        </p>
      </div>

      {sent ? (
        <div className="wx-form wx-sent" role="status">
          <svg className="tick" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" /><path d="M14 25l7 7 13-15" /></svg>
          <h3 ref={sentH} tabIndex={-1}>Thank you, {sent.first}.</h3>
          <p>Your note reached us. One of our engineers will write back to you at <strong>{sent.email}</strong> soon.</p>
          <p className="next">Want to talk sooner? <button type="button" className="link" onClick={book}>Book a 30-minute call</button></p>
          <button type="button" className="again" onClick={() => setSent(null)}>Send another note</button>
        </div>
      ) : (
      <form className="wx-form" onSubmit={submit} noValidate aria-labelledby="form-h"
        onInput={(e) => { const n = (e.target as HTMLInputElement).name; if (err.includes(n) && (e.target as HTMLInputElement).value.trim()) setErr(err.filter((k) => k !== n)); }}>
        <h3 id="form-h">Or send us a note</h3>
        <div className="two">
          <label>Name<input name="name" autoComplete="name" required {...inv('name')} /></label>
          <label>Email<input name="email" type="email" autoComplete="email" required {...inv('email')} /></label>
        </div>
        <label><span>Company <span className="opt">(optional)</span></span><input name="company" autoComplete="organization" /></label>
        <fieldset>
          <legend>What is it about? <span className="opt">(optional)</span></legend>
          <div className="chips">
            {[...services, 'Not sure yet'].map((s) => (
              <label className="chip" key={s}><input type="radio" name="service" value={s} />{s}</label>
            ))}
          </div>
        </fieldset>
        <label>Message<textarea name="message" rows={4} required {...inv('message')} /></label>
        <button type="submit" disabled={busy}>Send</button>
        <p className="note" role="status">{msg || (hubspot ? '' : 'Send opens your email program with the message filled in.')}</p>
        {hubspot && <p className="privacy">We keep your note in HubSpot, our contact system, to reply to you. <a href="/privacy/">Privacy</a></p>}
      </form>
      )}

      <dialog className="wx-cal-dlg" ref={dlg} aria-label="Book a 30-minute call" onClick={(e) => { if (e.target === dlg.current) dlg.current.close(); }}>
        <div className="bar">
          <span>Book a 30-minute call</span>
          <a href={calUrl(cal, false)} target="_blank" rel="noopener">Open in a new tab</a>
          <button type="button" onClick={() => dlg.current?.close()} aria-label="Close">×</button>
        </div>
        {src && <iframe src={src} title="cal.com booking calendar" loading="lazy" />}
      </dialog>
    </div>
  );
}
