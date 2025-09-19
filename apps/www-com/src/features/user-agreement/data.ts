import fs from "node:fs";
import path from "node:path";
import { MarkdownContent } from "./type";

export function getUserAgreementMarkdownContent(
  langCode: string,
): MarkdownContent {
  const fileName = `UserAgreement-${langCode}.md`;
  const filePath = path.join(process.cwd(), "public", "md", fileName);
  const content = fs.readFileSync(filePath, "utf8");
  return {
    name: fileName,
    content,
  };
}
