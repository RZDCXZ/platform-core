"use client";

import {
  BlockTypeSelect,
  BoldItalicUnderlineToggles,
  ButtonWithTooltip,
  ChangeCodeMirrorLanguage,
  codeBlockPlugin,
  codeMirrorPlugin,
  CodeToggle,
  ConditionalContents,
  CreateLink,
  diffSourcePlugin,
  DiffSourceToggleWrapper,
  DirectiveDescriptor,
  directivesPlugin,
  frontmatterPlugin,
  headingsPlugin,
  imagePlugin,
  InsertCodeBlock,
  InsertImage,
  insertMarkdown$,
  InsertTable,
  InsertThematicBreak,
  linkDialogPlugin,
  linkPlugin,
  listsPlugin,
  ListsToggle,
  markdownShortcutPlugin,
  MDXEditor,
  NestedLexicalEditor,
  quotePlugin,
  Separator,
  StrikeThroughSupSubToggles,
  tablePlugin,
  thematicBreakPlugin,
  toolbarPlugin,
  UndoRedo,
  usePublisher,
  type MDXEditorMethods,
  type MDXEditorProps,
} from "@mdxeditor/editor";
import { preprocessTableLinks } from "@repo/ts-utils/markdown";
import { AlignCenter } from "lucide-react";
import { ContainerDirective } from "mdast-util-directive";
import { useMemo, useRef, type ForwardedRef } from "react";

const CenterDirectiveDescriptor: DirectiveDescriptor = {
  name: "center",
  type: "containerDirective",
  testNode(node) {
    return node.name === "center";
  },
  attributes: [],
  hasChildren: true,
  Editor: () => {
    return (
      <div className="mdx-center-block border text-center">
        <NestedLexicalEditor<ContainerDirective>
          block
          getContent={(node) => node.children}
          // eslint-disable-next-line @typescript-eslint/no-explicit-any -- ignore next line
          getUpdatedMdastNode={(mdastNode, children: any) => ({
            ...mdastNode,
            children: children,
          })}
        />
      </div>
    );
  },
};

const CenterButton = ({
  editorRef,
}: {
  editorRef: React.RefObject<HTMLDivElement | null>;
}) => {
  const insertMarkdown = usePublisher(insertMarkdown$);

  return (
    <ButtonWithTooltip title="Align Center">
      <AlignCenter
        size={24}
        onClick={() => {
          const selection = window.getSelection();
          if (
            !selection ||
            selection.rangeCount === 0 ||
            !editorRef.current?.contains(
              selection.getRangeAt(0).commonAncestorContainer,
            )
          ) {
            return;
          }

          const range = selection.getRangeAt(0);
          const selectedElement = range.commonAncestorContainer.parentElement;
          const isCentered =
            selectedElement?.closest(".mdx-center-block") !== null;

          // 如果已经居中，则不进行操作
          if (isCentered) {
            return;
          }

          const selectedText = selection.toString();
          // 如果有选中文本则居中选中文本，否则插入空的居中块
          if (selectedText && selectedText.trim() !== "") {
            insertMarkdown(`:::center\n${selectedText}\n:::`);
          } else {
            insertMarkdown(":::center\n\n:::");
          }
        }}
      />
    </ButtonWithTooltip>
  );
};

export default function InitializedMDXEditor({
  editorRef,
  showToolbar = true,
  markdown,
  ...props
}: {
  editorRef: ForwardedRef<MDXEditorMethods> | null;
  showToolbar?: boolean;
} & MDXEditorProps & {
    imageUploadHandler?: (file: File) => Promise<string>;
  }) {
  const editorContainerRef = useRef<HTMLDivElement>(null);

  // 预处理 markdown 内容
  const processedMarkdown = useMemo(() => {
    return markdown ? preprocessTableLinks(markdown) : markdown;
  }, [markdown]);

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
      directivesPlugin({
        directiveDescriptors: [CenterDirectiveDescriptor],
      }),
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
                        <CenterButton editorRef={editorContainerRef} />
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
  }, [showToolbar, editorContainerRef]);

  return (
    <div ref={editorContainerRef} className="mdxeditor">
      <MDXEditor
        contentEditableClassName="prose prose-editor max-w-none"
        plugins={plugins}
        {...props}
        markdown={processedMarkdown}
        ref={editorRef}
      />
    </div>
  );
}
