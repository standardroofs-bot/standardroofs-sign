import { readFileSync } from "node:fs";
import { join } from "node:path";
import { V5ReferenceHome } from "./v5-reference-home";

export function V5ReferencePage() {
  const markup = readFileSync(join(process.cwd(), "src/app/(marketing)/v5-home-sections.html"), "utf8");
  return <V5ReferenceHome markup={markup} />;
}
