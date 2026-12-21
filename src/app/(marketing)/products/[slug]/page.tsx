import { CatalogPage } from "../../catalog-page";
import { notFound } from "next/navigation";

const slugs = ["electronic-signatures", "request-signatures", "document-editor", "document-management", "templates", "bulk-sending", "web-forms", "pdf-tools", "agreement-automation", "agreement-management", "mobile-signing", "whatsapp-signing"];
export function generateStaticParams() { return slugs.map((slug) => ({ slug })); }
export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!slugs.includes(slug)) notFound();
  return <CatalogPage kind="products" slug={slug}/>;
}
