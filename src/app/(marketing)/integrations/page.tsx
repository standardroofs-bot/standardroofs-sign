import { ExtendedPage } from "../extended-page";
import { IntegrationMarketplace } from "./marketplace";
export const metadata = { title: "Integrations" };
export default function IntegrationsPage() { return <><ExtendedPage pageKey="integrations"/><section className="marketplace-section"><div className="site-container marketplace-heading"><p className="eyebrow"><span className="eyebrow-dot"/> Integration directory</p><h2>Know what connects today.</h2><p>Availability labels describe current setup. Planned connectors are not active product integrations.</p></div><IntegrationMarketplace/></section></>; }
