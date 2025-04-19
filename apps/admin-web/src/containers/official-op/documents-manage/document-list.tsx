import { PlusOutlined, QuestionCircleOutlined } from '@ant-design/icons';
import { MarkdownContent } from '@haivivi/pms-sdk-ts';
import { Button, Form, Input, List, message, Modal, Popconfirm } from 'antd';
import { useCallback, useEffect } from 'react';

import { useGetMarkDownDocument, useMarkDownDocument } from 'src/features/documents-manage';
import { useApi } from 'src/lib/react-api';
import { useSlice } from 'src/lib/react-slice';
import { pms } from 'src/services';

import { DeleteIcon, PopConfirmContent, DocumentList as StyledDocumentList } from './documents-manage.style';

interface DocumentListProps {
  onSelectDocument: (document: MarkdownContent | null) => void;
  updatedDocument: MarkdownContent | null;
  onListEmptyChange: (isEmpty: boolean) => void;
}

type State = {
  documentList: MarkdownContent[];
  selectedDocId: string;
  isModalVisible: boolean;
};

const initialState: State = {
  documentList: [],
  selectedDocId: '',
  isModalVisible: false,
};

const reducers = {
  setDocumentList(state: State, payload: MarkdownContent[]) {
    state.documentList = payload;
  },
  setSelectedDocId(state: State, payload: string) {
    state.selectedDocId = payload;
  },
  setIsModalVisible(state: State, payload: boolean) {
    state.isModalVisible = payload;
  },
  updateDocumentInList(state: State, payload: MarkdownContent) {
    const index = state.documentList.findIndex((doc) => doc.id === payload.id);
    if (index !== -1) {
      state.documentList[index] = payload;
    }
  },
};

export const DocumentList: React.FC<DocumentListProps> = ({ onSelectDocument, updatedDocument, onListEmptyChange }) => {
  const [{ documentList, selectedDocId, isModalVisible }, dispatch] = useSlice(reducers, initialState);

  const [form] = Form.useForm();

  const [{ fetched, result, loading: listLoading }, getDocumentList] = useMarkDownDocument({ _limit: 1000 });
  const [{ loading: createLoading }, create] = useApi(pms.createMarkdownContent);
  const [{ loading: deleteLoading }, deleteDoc] = useApi(pms.deleteMarkdownContent);
  const [, getDocument] = useGetMarkDownDocument();

  useEffect(() => {
    if (fetched) {
      if (result) {
        dispatch.setDocumentList(result);
        onListEmptyChange(result.length === 0);
        if (result.length > 0 && !selectedDocId) {
          handleSelectDocument(result[0].id);
        }
      } else {
        onListEmptyChange(true);
      }
    }
  }, [fetched, result, dispatch, onListEmptyChange]);

  useEffect(() => {
    if (updatedDocument) {
      dispatch.updateDocumentInList(updatedDocument);
    }
  }, [updatedDocument, selectedDocId, dispatch]);

  const handleSelectDocument = useCallback(
    (id: string) => {
      if (id !== selectedDocId) {
        dispatch.setSelectedDocId(id);
        getDocument({ markdownContentId: id }).then((result) => {
          if (result) {
            onSelectDocument(result);
          }
        });
      }
    },
    [getDocument, selectedDocId, onSelectDocument, dispatch]
  );

  const handleDelete = useCallback(
    async (id: string) => {
      try {
        await deleteDoc({ markdownContentId: id });
        message.success('文档删除成功');
        const updatedList = await getDocumentList({ _limit: 1000 });
        dispatch.setDocumentList(updatedList);
        if (updatedList && updatedList.length > 0) {
          if (id === selectedDocId) {
            handleSelectDocument(updatedList[0].id);
          }
        } else {
          dispatch.setSelectedDocId('');
          onSelectDocument(null);
          onListEmptyChange(true);
        }
      } catch (error) {
        message.error('删除文档失败');
      }
    },
    [deleteDoc, getDocumentList, selectedDocId, handleSelectDocument, onSelectDocument, dispatch, onListEmptyChange]
  );

  const showModal = useCallback(() => {
    form.resetFields();
    dispatch.setIsModalVisible(true);
  }, [form, dispatch]);

  const handleOk = useCallback(async () => {
    try {
      const values = await form.validateFields();
      const newDoc = await create({ body: { name: values.docName, content: ' ' } }); // content不能为空,这里默认是一个空字符串
      if (newDoc) {
        message.success('新文档创建成功');
        dispatch.setIsModalVisible(false);
        const updatedList = await getDocumentList({ _limit: 1000 });
        if (updatedList && updatedList.length > 0) {
          handleSelectDocument(newDoc.id);
        }
      }
    } catch (error) {
      if (error instanceof Error) {
        message.error('创建文档失败: ' + error.message);
      }
    }
  }, [form, create, getDocumentList, handleSelectDocument, dispatch]);

  const handleCancel = useCallback(() => {
    form.resetFields();
    dispatch.setIsModalVisible(false);
  }, [form, dispatch]);

  return (
    <>
      <Button
        icon={<PlusOutlined />}
        style={{ border: '1px dashed', width: '108px', height: '32px', marginLeft: '37px' }}
        onClick={showModal}
      >
        新建文档
      </Button>
      <StyledDocumentList
        dataSource={documentList}
        loading={listLoading}
        renderItem={(item: MarkdownContent) => (
          <List.Item
            className={item.id === selectedDocId ? 'selected' : ''}
            onClick={() => handleSelectDocument(item.id)}
          >
            <span className="doc-name">{item.name}</span>
            <Popconfirm
              title=""
              icon={null}
              description={
                <PopConfirmContent>
                  <QuestionCircleOutlined />
                  <span>是否确认删除？</span>
                </PopConfirmContent>
              }
              onConfirm={() => handleDelete(item.id)}
              okText="确认"
              cancelText="取消"
              okButtonProps={{ loading: deleteLoading }}
            >
              <DeleteIcon />
            </Popconfirm>
          </List.Item>
        )}
      />
      <Modal
        title="新建文档"
        open={isModalVisible}
        onOk={handleOk}
        onCancel={handleCancel}
        confirmLoading={createLoading}
        styles={{ body: { padding: '20px', paddingTop: '50px' } }}
      >
        <Form form={form}>
          <Form.Item
            name="docName"
            label="文档名"
            rules={[{ required: true, whitespace: true, message: '请输入合法的文件名称' }]}
          >
            <Input placeholder="请输入文档名称" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};
