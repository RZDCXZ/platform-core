import fs from "node:fs";
import path from "node:path";

import MarkdownIt from "markdown-it";
import { Header } from "src/components/header";
import MdPage from "src/components/md-page";
import { LANGUAGES } from "src/lib/i18n";
import { replaceLink } from "src/lib/md";

interface ComponentProps {
  params: Promise<{
    lang: string;
  }>;
}

function getMarkdownContent(lang: string) {
  const fileName =
    lang === LANGUAGES.EN ? "TermsofService-en.md" : "TermsofService-ch.md";
  const filePath = path.join(process.cwd(), "public", "md", fileName);
  const fileContent = fs.readFileSync(filePath, "utf8");

  const md = new MarkdownIt();
  return md.render(fileContent);
}

export default async function Page(props: ComponentProps) {
  const params = await props.params;

  const { lang } = params;

  let htmlContent = getMarkdownContent(lang);
  htmlContent = replaceLink(
    htmlContent,
    "legal@haivivi.com",
    "mailto:legal@haivivi.com",
  );
  return (
    <div className="bg-white py-16 text-black" id="terms-service-page">
      <Header initTextWhite={false} />
      <MdPage content={htmlContent} />
    </div>
  );
}
