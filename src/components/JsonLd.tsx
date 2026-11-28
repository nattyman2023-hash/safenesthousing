/**
 * Renders schema.org structured data. `<` is escaped so text from the CRM (titles, summaries)
 * can never close the script element early.
 */
export function JsonLd({ data }: { data: object | object[] }) {
  const items = Array.isArray(data) ? data : [data];
  return <>{items.map((item, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(item).replace(/</g, '\\u003c') }} />)}</>;
}
