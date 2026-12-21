import { ContentHub } from "./content-hub";
import { extendedPages } from "./hub-copy";

export function ExtendedPage({ pageKey }: { pageKey: keyof typeof extendedPages }) {
  return <ContentHub {...extendedPages[pageKey]} />;
}
