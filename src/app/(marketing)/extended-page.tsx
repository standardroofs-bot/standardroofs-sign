import type { ReactNode } from "react";
import { ContentHub } from "./content-hub";
import { extendedPages } from "./hub-copy";

export function ExtendedPage({
  pageKey,
  children,
}: {
  pageKey: keyof typeof extendedPages;
  children?: ReactNode;
}) {
  return <ContentHub {...extendedPages[pageKey]}>{children}</ContentHub>;
}
