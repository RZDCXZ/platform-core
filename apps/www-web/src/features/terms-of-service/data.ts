import fs from "node:fs";
import path from "node:path";
import { toTermsOfServiceMarkdownContent } from "./dto";
import { MarkdownContent } from "./type";

export function getTermsOfServiceMarkdownContent(
  langCode: string,
): MarkdownContent {
  const fileName = `TermsofService-${langCode}.md`;
  const filePath = path.join(process.cwd(), "public", "md", fileName);
  const content = fs.readFileSync(filePath, "utf8");
  return toTermsOfServiceMarkdownContent({
    name: fileName,
    content,
  });
}
