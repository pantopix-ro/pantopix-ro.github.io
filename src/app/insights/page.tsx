import InsightsView from '@/components/views/InsightsView';
import { getInsights } from '@/lib/tina';

export const metadata = { title: 'Insights', description: 'Practical lessons from real projects in UX, cloud, platforms and AI, written by the people who built them.' };

export default async function Insights() {
  const list = await getInsights();
  return (
    <>
      <section className="page-hero dark glow">
        <div className="wrap">
          <span className="eyebrow">Insights</span>
          <h1 style={{ marginTop: 12 }}>Lessons from real projects</h1>
          <p className="lede">Practical notes on UX, platforms, cloud and AI, written by the people who built them.</p>
        </div>
      </section>
      <section style={{ background: 'var(--paper)' }}>
        <div className="wrap">
          <InsightsView list={list} />
        </div>
      </section>
    </>
  );
}
