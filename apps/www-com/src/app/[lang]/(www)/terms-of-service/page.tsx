import fs from "node:fs";
import path from "node:path";

import MarkdownIt from "markdown-it";

import { Header } from "src/components/header";
import MdPage from "src/components/md-page";
import { replaceLink } from "src/lib/md";

interface ComponentProps {
  params: {
    lang: string;
  };
}

function getMarkdownContent(lang: string) {
  const fileName =
    lang === "en" ? "TermsofService-en.md" : "TermsofService-ch.md";
  const filePath = path.join(process.cwd(), "public", "md", fileName);
  const fileContent = fs.readFileSync(filePath, "utf8");

  const md = new MarkdownIt();
  return md.render(fileContent);
}

export default function Page({ params: { lang } }: ComponentProps) {
  let htmlContent = getMarkdownContent(lang);
  htmlContent = replaceLink(
    htmlContent,
    "legal@haivivi.com",
    "mailto:legal@haivivi.com",
  );
  return (
    <div className="bg-white text-black py-16" id="terms-service-page">
      <Header initTextWhite={false} lang={lang} />
      <MdPage content={htmlContent} />
    </div>
  );
}
