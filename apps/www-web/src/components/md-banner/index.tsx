"use client";

import MarkdownIt from "markdown-it";
import markdownContainer from "markdown-it-container";
import MdPage from "src/components/md-page";
import { cn } from "src/lib/utils";

interface ComponentProps {
  content: string;
  isMarkdown?: boolean;
  className?: string;
}

function renderMarkdown(content: string): string {
  const md = new MarkdownIt({
    breaks: true, // 启用换行符转换，将 \n 转换为 <br>
  }).use(markdownContainer, "center", {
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

  // 保存原始的链接渲染规则
  const defaultLinkRender =
    md.renderer.rules.link_open ||
    function (tokens, idx, options, _env, self) {
      return self.renderToken(tokens, idx, options);
    };

  // 自定义链接渲染规则，为所有链接添加 target="_blank" 和样式类
  md.renderer.rules.link_open = function (tokens, idx, options, env, self) {
    // 添加 target="_blank"
    tokens[idx].attrSet("target", "_blank");
    // 添加样式类
    tokens[idx].attrSet("class", "text-[#2CADE4]");

    // 调用原始渲染
    return defaultLinkRender(tokens, idx, options, env, self);
  };

  return md.render(content);
}

export default function MdBanner({
  content,
  isMarkdown = true,
  className,
}: ComponentProps) {
  const htmlContent = isMarkdown ? renderMarkdown(content) : content;

  return (
    <div className={cn("flex w-full max-w-[860px] justify-center", className)}>
      <MdPage content={htmlContent} />
    </div>
  );
}
