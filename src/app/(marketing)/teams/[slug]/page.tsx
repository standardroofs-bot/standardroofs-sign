import { CatalogPage } from "../../catalog-page";
import { notFound } from "next/navigation";

const slugs = ["small-business", "sales", "hr", "legal", "finance", "procurement", "operations", "enterprise"];
export function generateStaticParams() { return slugs.map((slug) => ({ slug })); }
export default async function TeamPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!slugs.includes(slug)) notFound();
  return <CatalogPage kind="teams" slug={slug}/>;
}
