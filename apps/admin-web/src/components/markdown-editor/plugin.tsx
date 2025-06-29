import { AlignCenterOutlined } from '@ant-design/icons';
import {
  AdmonitionDirectiveDescriptor,
  BlockTypeSelect,
  BoldItalicUnderlineToggles,
  codeBlockPlugin,
  codeMirrorPlugin,
  CodeToggle,
  CreateLink,
  diffSourcePlugin,
  DiffSourceToggleWrapper,
  DirectiveDescriptor,
  directivesPlugin,
  frontmatterPlugin,
  headingsPlugin,
  InsertAdmonition,
  InsertCodeBlock,
  insertMarkdown$,
  InsertTable,
  InsertThematicBreak,
  linkDialogPlugin,
  linkPlugin,
  listsPlugin,
  ListsToggle,
  markdownShortcutPlugin,
  NestedLexicalEditor,
  quotePlugin,
  tablePlugin,
  thematicBreakPlugin,
  toolbarPlugin,
  UndoRedo,
  usePublisher,
} from '@mdxeditor/editor';
import { Divider } from 'antd';
import { ContainerDirective, LeafDirective } from 'mdast-util-directive';

export async function expressImageUploadHandler(image: File) {
  const formData = new FormData();
  formData.append('image', image);
  const response = await fetch('/uploads/new', { method: 'POST', body: formData });
  const json = (await response.json()) as { url: string };
  return json.url;
}

interface YoutubeDirectiveNode extends LeafDirective {
  name: 'youtube';
  attributes: { id: string };
}

export const YoutubeDirectiveDescriptor: DirectiveDescriptor<YoutubeDirectiveNode> = {
  name: 'youtube',
  type: 'leafDirective',
  testNode(node) {
    return node.name === 'youtube';
  },
  attributes: ['id'],
  hasChildren: false,
  Editor: ({ mdastNode, lexicalNode, parentEditor }) => {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
        <button
          onClick={() => {
            parentEditor.update(() => {
              lexicalNode.selectNext();
              lexicalNode.remove();
            });
          }}
        >
          delete
        </button>
        <iframe
          width="560"
          height="315"
          src={`https://www.youtube.com/embed/${mdastNode.attributes?.id}`}
          title="YouTube video player"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        ></iframe>
      </div>
    );
  },
};

export const CenterDirectiveDescriptor: DirectiveDescriptor = {
  name: 'center',
  type: 'containerDirective',
  testNode(node) {
    return node.name === 'center';
  },
  attributes: [],
  hasChildren: true,
  Editor: () => {
    return (
      <div className="mdx-center-block text-center">
        <NestedLexicalEditor<ContainerDirective>
          block
          getContent={(node) => node.children}
          getUpdatedMdastNode={(mdastNode, children: any) => ({
            ...mdastNode,
            children: children,
          })}
        />
      </div>
    );
  },
};

const CenterButton = () => {
  const insertMarkdown = usePublisher(insertMarkdown$);

  return (
    <button
      type="button"
      className="_toolbarToggleItem_13kqw_187"
      style={{
        padding: '6px 8px',
        borderRadius: '6px',
      }}
      onClick={() => {
        const selection = window.getSelection();
        if (
          !selection ||
          !document.querySelector('.mdxeditor')?.contains(selection.getRangeAt(0).commonAncestorContainer)
        ) {
          return;
        }

        const range = selection.getRangeAt(0);
        const selectedElement = range.commonAncestorContainer.parentElement;
        const isCentered = selectedElement?.closest('.mdx-center-block') !== null;

        // 如果已经居中，则不进行操作
        if (isCentered) {
          return;
        }

        const selectedText = selection.toString();
        // 如果有选中文本则居中选中文本，否则插入空的居中块
        if (selectedText && selectedText.trim() !== '') {
          insertMarkdown(`:::center\n${selectedText}\n:::`);
        } else {
          insertMarkdown(`:::center\n\n:::`);
        }
      }}
      title="居中"
    >
      <AlignCenterOutlined style={{ fontSize: '16px' }} />
    </button>
  );
};

export const ALL_PLUGINS = [
  toolbarPlugin({
    toolbarContents: () => (
      <DiffSourceToggleWrapper options={['rich-text', 'source']}>
        {' '}
        <UndoRedo />
        <BoldItalicUnderlineToggles />
        <CodeToggle />
        <Divider type="vertical" />
        <CenterButton />
        <Divider type="vertical" />
        <ListsToggle />
        <Divider type="vertical" />
        <BlockTypeSelect />
        <Divider type="vertical" />
        <CreateLink />
        {/* <InsertImage /> */}
        {/* <Divider type="vertical" /> */}
        <InsertTable />
        <InsertThematicBreak />
        <Divider type="vertical" />
        <InsertCodeBlock />
        <Divider type="vertical" />
        <InsertAdmonition />
        <Divider type="vertical" />
      </DiffSourceToggleWrapper>
    ),
  }),
  listsPlugin(),
  quotePlugin(),
  headingsPlugin({ allowedHeadingLevels: [1, 2, 3] }),
  linkPlugin(),
  linkDialogPlugin(),
  // imagePlugin({
  //   imageUploadHandler: async (image: File) => Promise.resolve('https://picsum.photos/200/300'),
  // }),
  tablePlugin(),
  thematicBreakPlugin(),
  frontmatterPlugin(),
  codeBlockPlugin({ defaultCodeBlockLanguage: '' }),
  codeMirrorPlugin({
    codeBlockLanguages: {
      'js': 'JavaScript',
      'css': 'CSS',
      'txt': 'Plain Text',
      'tsx': 'TypeScript',
      '': 'Unspecified',
    },
  }),
  directivesPlugin({
    directiveDescriptors: [YoutubeDirectiveDescriptor, AdmonitionDirectiveDescriptor, CenterDirectiveDescriptor],
  }),
  diffSourcePlugin({ viewMode: 'rich-text', diffMarkdown: 'boo' }),
  markdownShortcutPlugin(),
];
