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
  const _regex = new RegExp(text, "g");
  const linkText = newText ?? text;
  return content.replace(
    _regex,
    isMarkdown
      ? `[${linkText}](${link})`
      : `<a href=${link}${openWithNewPage ? ' target="_blank" ' : " "}class='text-[#2CADE4]'>${linkText}</a>`,
  );
}
