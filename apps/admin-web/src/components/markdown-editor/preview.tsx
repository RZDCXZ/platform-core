import { MDXEditor } from "@mdxeditor/editor";

import { ALL_PLUGINS } from "src/components/markdown-editor/plugin";

import "@mdxeditor/editor/style.css";

type MarkdownPreviewProps = {
  value?: string;
};

export const MarkdownPreview: React.FC<MarkdownPreviewProps> = ({ value }) => {
  return <MDXEditor readOnly className="markdown-preview" markdown={value || ""} plugins={ALL_PLUGINS} />;
};
