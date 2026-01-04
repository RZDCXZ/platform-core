import { Flex, message, Row } from "antd";
import { useContext, useEffect, useRef } from "react";
import styled from "styled-components";

import { ContentLanguage, langOptions, useFaqContent } from "src/features/website-content";
import { useApi } from "src/lib/react-api";
import { useSlice } from "src/lib/react-slice";
import { ApiError, pms } from "src/services";

import { SuppportContext } from "./context";
import LanguageSelector from "./language-selector";
import FaqItemList from "./support/faq-item-list";
import { FaqData } from "./support/faq-title";
import FaqTitleList from "./support/faq-title-list";
import SaveButton from "./support/save-button";

interface EditorState {
  titleEditorVisible: boolean;
  isEditTitle: boolean;
}
const initEditorState: EditorState = {
  titleEditorVisible: false,
  isEditTitle: false,
};

const editorReducers = {
  openTitleEditor(state: EditorState, { isEdit }: { isEdit: boolean }) {
    state.titleEditorVisible = true;
    state.isEditTitle = isEdit;
  },
  closeTitleEditor(state: EditorState) {
    state.titleEditorVisible = false;
  },
};

interface SupportPageState {
  currentLang: ContentLanguage;
  faqData: FaqData[];
  selectedKey: string;
  isModified: boolean;
}

const initSupportPageState: SupportPageState = {
  currentLang: ContentLanguage.ZH,
  faqData: [],
  selectedKey: "",
  isModified: false,
};

const supportPageReducers = {
  setCurrentLang(state: SupportPageState, langCode: ContentLanguage) {
    state.currentLang = langCode;
  },
  setFaqData(state: SupportPageState, data: FaqData[]) {
    state.faqData = data;
    state.isModified = false;
  },
  updateFaqData(state: SupportPageState, fn: (data: FaqData[]) => FaqData[]) {
    state.faqData = fn(state.faqData);
    state.isModified = true;
  },
  setSelectedKey(state: SupportPageState, key: string) {
    state.selectedKey = key;
  },
};

export function SupportPage() {
  const [{ currentLang, faqData, selectedKey, isModified }, supportPageActions] = useSlice(
    supportPageReducers,
    initSupportPageState
  );
  const [{ titleEditorVisible, isEditTitle }, editorActions] = useSlice(editorReducers, initEditorState);

  const autoIncrementCounter = useRef(0);
  const getCounter = () => {
    return autoIncrementCounter.current++;
  };

  const onSuccess = () => {
    message.success("保存成功");
    supportPageActions.setFaqData(faqData);
  };

  const onFailure = (err: ApiError) => {
    message.error(err.message);
  };

  const onSave = async () => {
    const content = faqData.map((row) => {
      const { key, ...rest } = row;

      const updatedItems = rest.items ? rest.items.map(({ key, ...itemRest }) => ({ ...itemRest })) : [];

      return { ...rest, items: updatedItems };
    });
    await upsertFagPage({ langCode: currentLang, body: { content } });
  };

  const [upsertState, upsertFagPage] = useApi(pms.upsertFaqContent, { onSuccess, onFailure });

  const [fetchState, getFaqContent] = useFaqContent(currentLang);

  useEffect(() => {
    const source = fetchState.result
      ? fetchState.result.content.map((section) => ({
          ...section,
          key: getCounter().toString(),
          items: section.items.map((item) => ({
            ...item,
            key: getCounter().toString(),
          })),
        }))
      : [];

    supportPageActions.setFaqData(source);
    supportPageActions.setSelectedKey("");
  }, [fetchState]);

  const contextValue = {
    fetchState,
    titleEditorVisible,
    isEditTitle,
    editorActions,
    currentLang,
    faqData,
    selectedKey,
    isModified,
    supportPageActions,
    getCounter,
  };

  return (
    <SuppportContext.Provider value={contextValue}>
      <Flex
        justify="end"
        align="center"
        style={{
          width: "100%",
          height: 56,
          paddingTop: 8,
          paddingRight: 24,
          fontSize: 14,
          color: "rgba(0,0,0,0.25)",
          borderBottom: "1px rgba(0,0,0,0.15) solid",
        }}
      >
        <Selector
          className="content-top-lang"
          defaultValue={ContentLanguage.ZH}
          options={langOptions}
          onChange={(value) => {
            if (value) {
              supportPageActions.setCurrentLang(value as ContentLanguage);
              getFaqContent({ langCode: value as ContentLanguage });
            }
          }}
          disabled={isModified}
        />
        <SaveButton onClick={onSave} loading={upsertState.loading} disabled={!isModified} />
      </Flex>
      <Row>
        <FaqTitleList />
        <FaqItemList />
      </Row>
    </SuppportContext.Provider>
  );
}

export const useSuppportContext = () => {
  return useContext(SuppportContext);
};

const Selector = styled(LanguageSelector)`
  .ant-select-selection-search {
    color: rgba(0, 0, 0, 0.25);
  }

  .ant-select-selection-item {
    color: rgba(0, 0, 0, 0.25);
  }
`;
