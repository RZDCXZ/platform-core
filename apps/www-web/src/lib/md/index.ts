import { preprocessTableLinks } from "@repo/ts-utils/markdown";
const regex = /<h[1-6][^>]*>(.*?)<\/h[1-6]>/gi;

export function findMdTitles(content: string | string[]): string[] {
  const hTags: string[] = [];

  let match;

  const processText = (text: string) => {
    while ((match = regex.exec(text)) !== null) {
      hTags.push(match[1]);
    }
  };

  if (Array.isArray(content)) {
    content.forEach(processText);
  } else {
    processText(content);
  }
  return hTags;
}

export function generateAnchors(content: string, ids: string[]): string {
  let index = 0;
  return content.replace(regex, (match) => {
    const id = ids[index++];
    const p = match.substring(0, match.indexOf(">"));
    return match.replace(p, `${p} id="${id}" class="hover:text-[#2CADE4]"`);
  });
}

export function replaceLink(
  content: string,
  text: string,
  link: string,
  newText?: string,
  openWithNewPage = true,
  isMarkdown = false,
) {
  const linkText = newText ?? text;

  if (isMarkdown) {
    content = preprocessTableLinks(content);
    // 对于 markdown 模式，需要避免重复处理已经存在的链接
    // 检查是否已经存在 markdown 链接格式
    const existingLinkRegex = new RegExp(
      `\\[${text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\]\\([^)]+\\)`,
      "g",
    );

    // 如果已经存在链接，则不处理
    if (existingLinkRegex.test(content)) {
      return content;
    }

    // 创建正则表达式，匹配不在链接中的文本
    const _regex = new RegExp(
      `(?<!\\[)${text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?!\\])`,
      "g",
    );
    return content.replace(_regex, `[${linkText}](${link})`);
  } else {
    const _regex = new RegExp(text, "g");
    return content.replace(
      _regex,
      `<a href=${link}${openWithNewPage ? ' target="_blank" ' : " "}class='text-[#2CADE4]'>${linkText}</a>`,
    );
  }
}
