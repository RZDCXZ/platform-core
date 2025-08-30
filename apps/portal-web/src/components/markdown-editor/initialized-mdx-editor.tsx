"use client";

import {
  BlockTypeSelect,
  BoldItalicUnderlineToggles,
  ChangeCodeMirrorLanguage,
  codeBlockPlugin,
  codeMirrorPlugin,
  CodeToggle,
  ConditionalContents,
  CreateLink,
  diffSourcePlugin,
  DiffSourceToggleWrapper,
  frontmatterPlugin,
  headingsPlugin,
  imagePlugin,
  InsertCodeBlock,
  InsertImage,
  InsertTable,
  InsertThematicBreak,
  linkDialogPlugin,
  linkPlugin,
  listsPlugin,
  ListsToggle,
  markdownShortcutPlugin,
  MDXEditor,
  quotePlugin,
  Separator,
  StrikeThroughSupSubToggles,
  tablePlugin,
  thematicBreakPlugin,
  toolbarPlugin,
  UndoRedo,
  type MDXEditorMethods,
  type MDXEditorProps,
} from "@mdxeditor/editor";
import { useMemo, type ForwardedRef } from "react";

export default function InitializedMDXEditor({
  editorRef,
  showToolbar = true,
  ...props
}: {
  editorRef: ForwardedRef<MDXEditorMethods> | null;
  showToolbar?: boolean;
} & MDXEditorProps & {
    imageUploadHandler?: (file: File) => Promise<string>;
  }) {
  const plugins = useMemo(() => {
    const base = [
      listsPlugin(),
      quotePlugin(),
      headingsPlugin({ allowedHeadingLevels: [1, 2, 3] }),
      linkPlugin(),
      linkDialogPlugin(),
      imagePlugin({
        // imageAutocompleteSuggestions: ['https://picsum.photos/600/400'],
        imageUploadHandler: props.imageUploadHandler
          ? props.imageUploadHandler
          : async (image: File) => {
              try {
                // 创建一个 FileReader 对象来读取文件
                const reader = new FileReader();

                // 返回一个 Promise 来处理异步读取
                return new Promise((resolve, reject) => {
                  reader.onload = () => {
                    // reader.result 包含了 base64 编码的图片
                    resolve(reader.result as string);
                  };

                  reader.onerror = () => {
                    console.error("图片转换为 base64 失败");
                    reject(new Error("图片转换为 base64 失败"));
                  };

                  // 读取文件内容为 DataURL (base64)
                  reader.readAsDataURL(image);
                });
              } catch (error) {
                console.error("图片处理失败:", error);
                throw error;
              }
            },
      }),
      tablePlugin(),
      thematicBreakPlugin(),
      frontmatterPlugin(),
      codeBlockPlugin({ defaultCodeBlockLanguage: "" }),
      codeMirrorPlugin({
        codeBlockLanguages: {
          js: "JavaScript",
          css: "CSS",
          txt: "Plain Text",
          tsx: "TypeScript",
          "": "Unspecified",
        },
      }),
      diffSourcePlugin({ viewMode: "rich-text", diffMarkdown: "boo" }),
      markdownShortcutPlugin(),
    ];
    if (showToolbar) {
      base.unshift(
        toolbarPlugin({
          toolbarContents: () => (
            <DiffSourceToggleWrapper>
              <ConditionalContents
                options={[
                  {
                    when: (editor) => editor?.editorType === "codeblock",
                    contents: () => <ChangeCodeMirrorLanguage />,
                  },
                  {
                    fallback: () => (
                      <>
                        <UndoRedo />
                        <Separator />
                        <BoldItalicUnderlineToggles />
                        <CodeToggle />
                        <Separator />
                        <StrikeThroughSupSubToggles />
                        <Separator />
                        <ListsToggle />
                        <Separator />
                        <BlockTypeSelect />
                        <Separator />
                        <CreateLink />
                        <InsertImage />
                        <Separator />
                        <InsertTable />
                        <InsertThematicBreak />
                        <Separator />
                        <InsertCodeBlock />
                      </>
                    ),
                  },
                ]}
              />
            </DiffSourceToggleWrapper>
          ),
        }),
      );
    }
    return base;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intended
  }, [showToolbar]);

  return (
    <MDXEditor
      contentEditableClassName="prose prose-editor max-w-none"
      plugins={plugins}
      {...props}
      ref={editorRef}
    />
  );
}
