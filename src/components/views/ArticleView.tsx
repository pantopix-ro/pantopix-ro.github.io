'use client';
// An insight as a full article page: dark header, the text with an "In this article" list beside it, a checklist
// box, FAQ, the author, and more insights. Everything comes from the insight's entry in Tina (Insights → the
// article), so it can be edited there. Each "## heading" in the body becomes an entry in the side list.
import { useTina } from 'tinacms/dist/react';
import { TinaMarkdown } from 'tinacms/dist/rich-text';
import { tf } from '@/lib/tf';
import type { TinaProps } from '@/lib/tina';

const plain = (n: any): string => (n?.text ?? '') + (n?.children ?? []).map(plain).join('');
const slug = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();

// A numbered list whose items all start in bold ("1. **Top menu** Choose the area") shows as numbered steps
// side by side in a grey box, as in the PIM article design.
const lineOf = (li: any) => li?.children?.find((c: any) => c.type === 'lic' || c.type === 'p') ?? li;
const isSteps = (n: any) => n.type === 'ol' && n.children?.length > 1 && n.children.every((li: any) => lineOf(li)?.children?.[0]?.bold);
function Steps({ node }: { node: any }) {
  return (
    <div className="art-steps">
      {node.children.map((li: any, i: number) => {
        const parts: any[] = lineOf(li)?.children ?? [];
        const label = parts.filter((t) => t.bold).map(plain).join('').replace(/:\s*$/, '');
        const text = parts.filter((t) => !t.bold).map(plain).join('').replace(/^[\s:]+/, '');
        return <div key={i}><span className="n">{i + 1}</span><b>{label}</b><span>{text}</span></div>;
      })}
    </div>
  );
}

export type MorePost = { title: string; category: string; author: string; href: string };

export default function ArticleView({ page, more }: { page: TinaProps; more: MorePost[] }) {
  const d = useTina(page).data.insights;
  const nodes: any[] = d.body?.children ?? [];
  const toc = nodes.filter((n) => n.type === 'h2').map((n) => ({ id: slug(plain(n)), text: plain(n) }));
  // The big title: Headline if set (else the card title). The coral part is "Coral part of the headline" when it
  // appears in it, else everything after the first colon.
  const h1: string = d.headline || d.title || '';
  // non-breaking hyphens, so a word like e-Factura stays on one line in the big title
  const nb = (t: string) => t.replace(/-/g, '\u2011');
  const at = d.titleAccent ? h1.indexOf(d.titleAccent) : -1;
  const cut = h1.indexOf(':');
  const [head, accent, tail] = (at >= 0
    ? [h1.slice(0, at), d.titleAccent, h1.slice(at + d.titleAccent.length)]
    : cut > 0 ? [h1.slice(0, cut + 1), h1.slice(cut + 1), ''] : [h1, '', '']).map(nb);
  const faq = (d.faq ?? []).filter(Boolean);
  const checks = (d.checklist?.items ?? []).filter(Boolean);
  if (d.checklist?.title && checks.length) toc.push({ id: 'checklist', text: d.checklist.title });
  if (faq.length) toc.push({ id: 'faq', text: 'FAQ' });

  return (
    <>
      <section className={'art-hero' + (d.heroPhoto ? ' has-photo' : '')}>
        <div className="wrap">
          {/* a cut-out portrait standing on the bottom edge, behind the right end of the text (wider than 900px) */}
          {d.heroPhoto && <img className="art-hero-photo" src={d.heroPhoto} alt="" data-tina-field={tf(d, 'heroPhoto')} />}
          <nav aria-label="Breadcrumb" className="art-crumb"><a href="/insights/">Insights</a> <span aria-hidden="true">/</span> <span data-tina-field={tf(d, 'category')}>{d.category}</span></nav>
          {d.kicker && <p className="art-kicker" data-tina-field={tf(d, 'kicker')}>{d.kicker}</p>}
          <h1 data-tina-field={tf(d, d.headline ? 'headline' : 'title')}>{head}{accent && <span className="accent">{accent}</span>}{tail}</h1>
          {d.lede && <p className="art-lede" data-tina-field={tf(d, 'lede')}>{d.lede}</p>}
          <p className="art-meta">
            <span><b data-tina-field={tf(d, 'author')}>{d.author}</b>{d.role && <> · <span data-tina-field={tf(d, 'role')}>{d.role}</span>, Pantopix RO</>}</span>
            <span data-tina-field={tf(d, 'readTime')}>{d.readTime} min read</span>
          </p>
        </div>
      </section>

      <section className="art-main">
        <div className="wrap art-grid">
          <article className="art-body" data-tina-field={tf(d, 'body')}>
            {nodes.map((n, i) =>
              n.type === 'h2'
                ? <h2 key={i} id={slug(plain(n))}>{plain(n)}</h2>
                : isSteps(n) ? <Steps key={i} node={n} />
                : <TinaMarkdown key={i} content={{ type: 'root', children: [n] }} />,
            )}

            {d.checklist?.title && checks.length > 0 && (
              <div id="checklist" className="art-check" data-tina-field={tf(d, 'checklist')}>
                <h2>{d.checklist.title}</h2>
                {d.checklist.intro && <p>{d.checklist.intro}</p>}
                <ol>{checks.map((q: string, i: number) => <li key={i}>{q}</li>)}</ol>
              </div>
            )}

            {faq.length > 0 && (
              <>
                <h2 id="faq">FAQ</h2>
                <div className="art-faq">
                  {faq.map((f: any, i: number) => (
                    <div key={i} data-tina-field={tf(d, 'faq', i)}>
                      <h3>{f.q}</h3>
                      <p>{f.a}</p>
                    </div>
                  ))}
                </div>
              </>
            )}

            <div className="art-author">
              {d.photo
                ? <img className="avatar" src={d.photo} alt="" data-tina-field={tf(d, 'photo')} />
                : <span className="avatar" aria-hidden="true">{initials(d.author ?? '')}</span>}
              <div>
                <b>{d.author}</b>
                {d.authorBio && <p data-tina-field={tf(d, 'authorBio')}>{d.authorBio}</p>}
              </div>
            </div>
          </article>

          <aside className="art-side">
            {toc.length > 0 && (
              <nav aria-label="In this article" className="art-toc">
                <span className="lbl">In this article</span>
                {toc.map((t) => <a key={t.id} href={'#' + t.id}>{t.text}</a>)}
              </nav>
            )}
            <div className="art-cta">
              <span className="lbl" data-tina-field={tf(d, 'ctaTitle')}>{d.ctaTitle || 'Free audit'}</span>
              {d.ctaHeading && <h2 data-tina-field={tf(d, 'ctaHeading')}>{d.ctaHeading}</h2>}
              <p data-tina-field={tf(d, 'ctaText')}>{d.ctaText || 'In five working days we review the two areas you choose and send a written report with the changes worth making first.'}</p>
              {/* another website opens in a new tab, as on the insights cards */}
              <a className="btn primary" href={d.ctaLink || '/audit/'} data-tina-field={tf(d, 'ctaButton')} {...(/^https?:/.test(d.ctaLink ?? '') ? { target: '_blank', rel: 'noopener' } : {})}>{d.ctaButton || 'Book your free audit'}</a>
            </div>
          </aside>
        </div>
      </section>

      {more.length > 0 && (
        <section className="art-more">
          <div className="wrap">
            <h2>More insights</h2>
            <div className="art-more-grid">
              {more.map((p) => (
                <a key={p.title} href={p.href}>
                  <span className="tag">{p.category}</span>
                  <h3>{p.title}</h3>
                  <span className="by">From our projects · {p.author}</span>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
