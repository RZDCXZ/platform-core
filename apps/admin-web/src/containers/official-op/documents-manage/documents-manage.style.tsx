import { DeleteOutlined } from '@ant-design/icons';
import { List } from 'antd';
import styled from 'styled-components';

export const LeftNav = styled.div`
  width: 183px;
  height: 100%;
  padding: 25px 0;
  border-right: 1px solid #f0f0f0;
  overflow: auto;
`;

export const DocumentList = styled(List)`
  margin-top: 25px;

  .ant-list-item {
    height: 40px;
    padding: 10px 0 10px 36px;
    display: flex;
    justify-content: flex-start;
    align-items: center;
    border-bottom: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    cursor: pointer;

    .doc-name {
      max-width: 120px;
      overflow: hidden;
      text-overflow: ellipsis;
      margin-right: 36px;
    }

    &.selected {
      background-color: #e6f7ff;
    }
  }
`;

export const RightContent = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 20px;
  overflow: hidden;
`;

export const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  .title {
    display: flex;
    flex-direction: column;
    .id {
      font-size: 14px;
      color: rgba(0, 0, 0, 0.45);
    }
  }
`;

export const EditorWrapper = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  .markdown-editor {
    .mdxeditor-rich-text-editor,
    .mdxeditor-source-editor {
      overflow: auto;
      height: 500px;
    }
  }
`;

export const DeleteIcon = styled(DeleteOutlined)`
  color: #ff4d4f;
  font-size: 16px;
  visibility: hidden;
  position: absolute;
  right: 20px;

  .ant-list-item.selected & {
    visibility: visible;
  }
`;

export const PopConfirmContent = styled.div`
  display: flex;
  align-items: center;

  .anticon {
    margin-right: 8px;
    font-size: 14px;
    color: #faad14;
  }
`;
