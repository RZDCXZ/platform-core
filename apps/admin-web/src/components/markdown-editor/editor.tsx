import { MDXEditor, MDXEditorMethods } from "@mdxeditor/editor";
import i18next from "i18next";
import { forwardRef, useImperativeHandle, useRef } from "react";
import { initReactI18next } from "react-i18next";

import enTranslation from "src/components/markdown-editor/locales/en.json";
import zhCNTranslation from "src/components/markdown-editor/locales/zh-cn.json";
import { ALL_PLUGINS } from "src/components/markdown-editor/plugin";

import "@mdxeditor/editor/style.css";

i18next.use(initReactI18next).init({
  resources: {
    "en": { translation: enTranslation }, // 英文翻译文件
    "zh-CN": { translation: zhCNTranslation }, // 简体中文翻译文件
  },
  lng: "zh-CN",
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
});

type MarkdownEditorProps = {
  onChange?: any;
  value?: string;
  placeholder?: string;
};

export type MarkdownEditorRef = {
  getEditorRef: () => MDXEditorMethods | null;
};

export const MarkdownEditor = forwardRef<MarkdownEditorRef, MarkdownEditorProps>(
  ({ value, onChange, placeholder }, ref) => {
    const editorRef = useRef<MDXEditorMethods | null>(null);

    useImperativeHandle(ref, () => ({
      getEditorRef: () => editorRef.current,
    }));

    return (
      <MDXEditor
        ref={editorRef}
        placeholder={placeholder}
        className="markdown-editor" // 确保这个类名存在
        markdown={value || ""}
        onChange={onChange}
        plugins={ALL_PLUGINS}
        translation={(key, defaultValue, interpolations) => String(i18next.t(key, defaultValue, interpolations))}
      />
    );
  }
);

MarkdownEditor.displayName = "MarkdownEditor";
