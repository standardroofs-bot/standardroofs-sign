import { CatalogPage } from "../../catalog-page";
import { notFound } from "next/navigation";

const slugs = ["construction", "real-estate", "manufacturing", "healthcare", "education", "finance", "technology", "professional-services"];
export function generateStaticParams() { return slugs.map((slug) => ({ slug })); }
export default async function IndustryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!slugs.includes(slug)) notFound();
  return <CatalogPage kind="industries" slug={slug}/>;
}
