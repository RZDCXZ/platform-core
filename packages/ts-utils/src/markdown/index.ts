// 预处理表格中的 URL 链接
export function preprocessTableLinks(content: string): string {
  if (!content) return content;

  // 只在表格行中处理 URL
  const lines = content.split("\n");
  const processedLines = lines.map((line) => {
    // 检查是否是表格行（包含 | 字符）
    if (line.includes("|")) {
      // 先检查是否已经包含 markdown 链接格式，如果有则不处理
      if (line.includes("[") && line.includes("](") && line.includes(")")) {
        return line;
      }

      // 只处理纯 URL（没有被方括号包围的）
      return line.replace(/(https?:\/\/[^\s[|]+)/g, "[$1]($1)");
    }
    return line;
  });

  return processedLines.join("\n");
}
