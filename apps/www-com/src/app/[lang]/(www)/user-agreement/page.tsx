import fs from "node:fs";
import path from "node:path";

import MarkdownIt from "markdown-it";
import markdownContainer from "markdown-it-container";
import { Header } from "src/components/header";
import MdBanner from "src/components/md-banner";
import { getDictionary } from "src/dictionaries";
import { LANGUAGES } from "src/lib/i18n";
import { replaceLink } from "src/lib/md";

import { getUserAgreementData } from "./action";

import type { Metadata } from "next";

interface ComponentProps {
  params: Promise<{
    lang: string;
  }>;
}

export async function generateMetadata(props: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  const { lang } = params;
  const dict = await getDictionary(lang);

  return {
    title: dict["User Agreement Page Title"],
    description: dict["User Agreement Page Description"],
  };
}

async function getMarkdownContent(lang: string) {
  const md = new MarkdownIt().use(markdownContainer, "center", {
    validate: (params: string) => params.trim() === "center",
    render: (
      tokens: Record<string, { nesting: number }>,
      idx: string | number,
    ) => {
      if (tokens[idx].nesting === 1) {
        return '<div class="md-custom-center">';
      }
      return "</div>";
    },
  });

  // 首先尝试从接口获取数据
  const apiData = await getUserAgreementData(lang);

  let content;
  if (apiData?.markdownContent?.content) {
    // 如果接口返回了内容，直接使用接口数据
    content = apiData.markdownContent.content;
  } else {
    // 如果接口没有返回内容，则读取本地文件
    const fileName =
      lang === LANGUAGES.EN ? "UserAgreement-en.md" : "UserAgreement-ch.md";
    const filePath = path.join(process.cwd(), "public", "md", fileName);
    content = fs.readFileSync(filePath, "utf8");
  }

  return md.render(content);
}

export default async function Page(props: ComponentProps) {
  const params = await props.params;

  const { lang } = params;

  let htmlContent = await getMarkdownContent(lang);
  htmlContent = replaceLink(
    htmlContent,
    "https://haivivi.com",
    "https://haivivi.com",
  );

  return (
    <div className="custom-em flex justify-center bg-white py-16 text-black">
      <Header initTextWhite={false} />
      <MdBanner content={htmlContent} />
    </div>
  );
}
