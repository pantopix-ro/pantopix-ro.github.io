import AuditForm from './AuditForm';
import { tf } from '@/lib/tf';

export default function Contact({ s, c, f }: { s: any; f?: string; c: { eyebrow?: string | null; title?: string | null; text?: string | null } }) {
  return (
    <section data-tina-field={f} id="contact" className="audit" aria-labelledby="audit-h">
      <div className="wrap">
        <div>
          <span className="eyebrow" data-tina-field={tf(c, 'eyebrow')}>{c.eyebrow}</span>
          <div style={{ marginTop: 12 }}><h2 id="audit-h" data-tina-field={tf(c, 'title')}>{c.title}</h2></div>
          <p className="deliver"><span data-tina-field={tf(c, 'text')}>{c.text}</span> <a href="/audit/" style={{ color: 'var(--coral)', fontWeight: 700 }}>What the audit covers →</a></p>
          <dl className="contact-list">
            <div><dt>Call</dt><dd><a href={s.calendar} target="_blank" rel="noopener">{s.calendar.replace('https://', '')}</a></dd></div>
            <div><dt>Email</dt><dd><a href={'mailto:' + s.email}>{s.email}</a></dd></div>
            <div><dt>Office</dt><dd>{s.address}</dd></div>
          </dl>
        </div>
        <AuditForm email={s.email} cal={s.calendar} />
      </div>
    </section>
  );
}
