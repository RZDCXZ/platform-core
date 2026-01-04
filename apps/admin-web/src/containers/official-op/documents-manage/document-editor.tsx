import { EditOutlined } from "@ant-design/icons";
import { MarkdownContent } from "@haivivi/pms-sdk-ts";
import { Button, message, Spin, Typography } from "antd";
import { useCallback, useEffect, useRef } from "react";

import { MarkdownEditor, MarkdownEditorRef } from "src/components/markdown-editor/editor";
import { useApi } from "src/lib/react-api";
import { useSlice } from "src/lib/react-slice";
import { pms } from "src/services";

import { EditorWrapper, Header } from "./documents-manage.style";

const { Text, Title } = Typography;

interface DocumentEditorProps {
  selectedDocument: MarkdownContent | null;
  onDocumentUpdated: (updatedDocument: MarkdownContent) => void;
  isLoading: boolean;
  isListEmpty: boolean;
}

type State = {
  isEdited: boolean; // 是否已编辑过 编辑过才可保存
  documentName: string; // 文档名称
  documentContent: string; // 文档内容
};

const initialState: State = {
  isEdited: false,
  documentName: "",
  documentContent: "",
};

const reducers = {
  setIsEdited: (state: State, payload: boolean) => {
    state.isEdited = payload;
  },
  setDocumentName: (state: State, payload: string) => {
    state.documentName = payload;
  },
  setDocumentContent: (state: State, payload: string) => {
    state.documentContent = payload;
  },
};

export const DocumentEditor: React.FC<DocumentEditorProps> = ({
  selectedDocument,
  onDocumentUpdated,
  isLoading,
  isListEmpty,
}) => {
  const editorRef = useRef<MarkdownEditorRef>(null);

  const [{ isEdited, documentName, documentContent }, dispatch] = useSlice(reducers, initialState);

  const [{ loading: updateLoading }, update] = useApi(pms.updateMarkdownContent);

  useEffect(() => {
    if (selectedDocument) {
      dispatch.setDocumentName(selectedDocument.name);
      dispatch.setDocumentContent(selectedDocument.content);
      editorRef.current?.getEditorRef()?.setMarkdown(selectedDocument.content);
      dispatch.setIsEdited(false);
    }
  }, [selectedDocument, dispatch]);

  const handleTitleChange = useCallback(
    (value: string) => {
      if (value.trim() === "") {
        return false;
      }
      dispatch.setDocumentName(value);
      dispatch.setIsEdited(true);
    },
    [dispatch]
  );

  const handleEditorChange = useCallback(() => {
    dispatch.setIsEdited(true);
    dispatch.setDocumentContent(editorRef.current?.getEditorRef()?.getMarkdown() || "");
  }, [dispatch]);

  const handleSave = useCallback(async () => {
    try {
      const updatedDocument = await update({
        markdownContentId: selectedDocument.id,
        body: { name: documentName, content: documentContent },
      });
      dispatch.setDocumentName(updatedDocument.name);
      dispatch.setDocumentContent(updatedDocument.content);
      dispatch.setIsEdited(false);
      message.success("文档更新成功");
      onDocumentUpdated(updatedDocument);
    } catch (error) {
      message.error("更新文档失败");
    }
  }, [selectedDocument, documentName, documentContent, update, onDocumentUpdated, dispatch]);

  if (isListEmpty) {
    return <div style={{ textAlign: "center", marginTop: "40px" }}>请先选择或新建文档</div>;
  }

  if (updateLoading || isLoading || !selectedDocument) {
    return <Spin style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100%" }} />;
  }

  return (
    <>
      <Header>
        <div className="title">
          <Title
            level={5}
            editable={{
              onChange: handleTitleChange,
              icon: <EditOutlined style={{ fontSize: "14px" }} />,
            }}
            style={{ marginTop: 0 }}
          >
            {documentName}
          </Title>
          <span className="id">
            ID:{" "}
            <Text copyable type="secondary">
              {selectedDocument.id}
            </Text>
          </span>
        </div>
        <Button type="primary" onClick={handleSave} loading={updateLoading} disabled={!isEdited}>
          保存
        </Button>
      </Header>
      <EditorWrapper>
        <MarkdownEditor
          ref={editorRef}
          placeholder="请输入内容"
          onChange={handleEditorChange}
          value={documentContent}
        />
      </EditorWrapper>
    </>
  );
};
