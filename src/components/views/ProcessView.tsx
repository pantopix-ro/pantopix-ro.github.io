'use client';
import { useTina } from 'tinacms/dist/react';
import Contact from '@/components/Contact';
import { tf } from '@/lib/tf';
import type { TinaProps } from '@/lib/tina';

// /process/: the header and packages come from the Process page document; children is the metro map.
export default function ProcessView({ page, s, children }: { page: TinaProps; s: any; children: React.ReactNode }) {
  const d = useTina(page).data.process;
  const hero = d.hero ?? {};
  const how = d.how ?? {};
  return (
    <>
      <section className="page-hero dark glow">
        <div className="wrap">
          <span className="eyebrow" data-tina-field={tf(hero, 'eyebrow')}>{hero.eyebrow}</span>
          <h1 style={{ marginTop: 12 }} data-tina-field={tf(hero, 'title')}>{hero.title}</h1>
          <p className="lede" data-tina-field={tf(hero, 'lede')}>{hero.lede}</p>
        </div>
      </section>
      <section style={{ background: 'var(--paper)' }}>
        <div className="wrap metro-wrap">
          <div className="metro">{children}</div>
          <p className="hint" data-tina-field={tf(d, 'hint')}>{d.hint}</p>
        </div>
      </section>
      <section className="how" aria-labelledby="pk-h">
        <div className="wrap">
          <div>
            <div className="sec-head" style={{ marginBottom: 0 }}><span className="eyebrow" data-tina-field={tf(how, 'eyebrow')}>{how.eyebrow}</span><h2 id="pk-h" data-tina-field={tf(how, 'title')}>{how.title}</h2><p data-tina-field={tf(how, 'intro')}>{how.intro}</p></div>
            <div className="pkgs">{how.packages?.map((p: any, i: number) => <div className="pkg" key={i} data-tina-field={tf(p)}><b>{p.name}</b><span>{p.text}</span></div>)}</div>
          </div>
          <div className="steps">
            {how.steps?.map((st: any, i: number) => <div className="step" key={i} data-tina-field={tf(st)}><h3>{st.name}</h3><small>{st.when}</small><p>{st.text}</p></div>)}
          </div>
        </div>
      </section>
      <Contact s={s} c={s.contact ?? {}} />
    </>
  );
}
