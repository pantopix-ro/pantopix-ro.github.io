// /classic/ became the homepage on 1 Dec 2026. Old links land here and go on to /.
export const metadata = { title: 'PANTOPIX RO', robots: { index: false }, alternates: { canonical: '/' } };

export default function Classic() {
  return (
    <>
      <meta httpEquiv="refresh" content="0; url=/" />
      <p style={{ padding: 32 }}>This page moved to <a href="/">pantopix.ro</a>.</p>
    </>
  );
}
