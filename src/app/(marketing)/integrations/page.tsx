import { ExtendedPage } from "../extended-page";
import { IntegrationMarketplace } from "./marketplace";

export const metadata = { title: "Integrations" };

export default function IntegrationsPage() {
  return (
    <ExtendedPage pageKey="integrations">
      <section className="border-t border-slate-200/80 bg-[#F8FAFF] py-16">
        <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-6">
          <div className="mb-8 max-w-2xl">
            <div className="v3-page-hero-label">
              <span className="v3-page-hero-rule" />
              Integration directory
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Know what connects today.
            </h2>
            <p className="mt-2.5 text-base leading-relaxed text-slate-600">
              Availability labels reflect current workspace setup. Planned connectors are transparently marked as roadmap items.
            </p>
          </div>
          <IntegrationMarketplace />
        </div>
      </section>
    </ExtendedPage>
  );
}
