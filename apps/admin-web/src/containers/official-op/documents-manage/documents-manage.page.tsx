import { MarkdownContent } from '@haivivi/pms-sdk-ts';
import { Flex } from 'antd';
import { useCallback, useEffect } from 'react';

import { useSlice } from 'src/lib/react-slice';

import { DocumentEditor } from './document-editor';
import { DocumentList } from './document-list';
import { LeftNav, RightContent } from './documents-manage.style';

type State = {
  selectedDocument: MarkdownContent | null;
  isLoading: boolean;
  isListEmpty: boolean;
};

const initialState: State = {
  selectedDocument: null,
  isLoading: true,
  isListEmpty: false,
};

const reducers = {
  setSelectedDocument: (state: State, payload: MarkdownContent) => {
    state.selectedDocument = payload;
  },
  setIsLoading: (state: State, payload: boolean) => {
    state.isLoading = payload;
  },
  setIsListEmpty: (state: State, payload: boolean) => {
    state.isListEmpty = payload;
  },
};

export default function DocumentsManagePage() {
  const [{ selectedDocument, isLoading, isListEmpty }, dispatch] = useSlice(reducers, initialState);

  const handleSelectDocument = useCallback(
    (document: MarkdownContent) => {
      dispatch.setIsLoading(true);
      dispatch.setSelectedDocument(document);
    },
    [dispatch]
  );

  const handleDocumentUpdated = useCallback(
    (updatedDocument: MarkdownContent) => {
      dispatch.setSelectedDocument(updatedDocument);
    },
    [dispatch]
  );

  useEffect(() => {
    if (selectedDocument) {
      dispatch.setIsLoading(false);
    }
  }, [selectedDocument, dispatch]);

  const handleListEmptyChange = useCallback(
    (isEmpty: boolean) => {
      dispatch.setIsListEmpty(isEmpty);
      dispatch.setIsLoading(false);
    },
    [dispatch]
  );

  return (
    <Flex style={{ backgroundColor: '#ffffff', height: '684px', borderRadius: '4px', overflow: 'hidden' }}>
      <LeftNav>
        <DocumentList
          onSelectDocument={handleSelectDocument}
          updatedDocument={selectedDocument}
          onListEmptyChange={handleListEmptyChange}
        />
      </LeftNav>
      <RightContent>
        <DocumentEditor
          selectedDocument={selectedDocument}
          onDocumentUpdated={handleDocumentUpdated}
          isLoading={isLoading}
          isListEmpty={isListEmpty}
        />
      </RightContent>
    </Flex>
  );
}
