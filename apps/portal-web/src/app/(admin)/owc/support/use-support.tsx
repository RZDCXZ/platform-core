"use client";

import { useState, useCallback, useMemo } from "react";
import { useForm } from "react-hook-form";

import { FaqPage, FaqSection, FaqItem } from "@/features/website-content/types";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { type SupportFormSchemaType } from "./schema";

interface HookProp {
  data: Record<string, FaqPage>;
  wwwEndpoint?: string;
}

const useHook = ({ data, wwwEndpoint }: HookProp) => {
  const [language, setLanguage] = useState<string>("zh");
  const [showLanguageChangeDialog, setShowLanguageChangeDialog] =
    useState(false);
  const [pendingLanguage, setPendingLanguage] = useState<string | null>(null);
  const [isContentChanged, setIsContentChanged] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const currentData = data[language];
  const initialSections = useMemo(
    () => currentData?.content || [],
    [currentData],
  );
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.owc.support.edit],
  });
  const [sections, setSections] = useState<FaqSection[]>(initialSections);

  // 获取第一个分类作为当前选中分类
  const firstSection = sections.length > 0 ? sections[0] : null;
  const [currentSection, setCurrentSection] = useState<FaqSection | null>(
    firstSection,
  );

  // 表单用于编辑当前分类的标题
  const form = useForm<SupportFormSchemaType>({
    defaultValues: {
      title: currentSection?.title || "",
    },
    disabled: !canEdit,
  });

  const { formState, reset } = form;

  // 切换语言
  const switchLanguage = useCallback(
    (newLang: string) => {
      const newData = data[newLang];
      const newSections = newData?.content || [];
      const firstNewSection = newSections.length > 0 ? newSections[0] : null;

      reset({
        title: firstNewSection?.title || "",
      });
      setSections(newSections);
      setCurrentSection(firstNewSection);
      setLanguage(newLang);
      setIsContentChanged(false);
    },
    [data, reset],
  );

  const handleLanguageChange = useCallback(
    (lang: string) => {
      const newLang = lang;

      if (newLang === language) return;

      if (formState.isDirty || isContentChanged) {
        setPendingLanguage(newLang);
        setShowLanguageChangeDialog(true);
      } else {
        switchLanguage(newLang);
      }
    },
    [language, formState.isDirty, isContentChanged, switchLanguage],
  );

  const handleCancelSwitch = useCallback(() => {
    setPendingLanguage(null);
    setShowLanguageChangeDialog(false);
  }, []);

  const handleDiscardChangesAndSwitch = useCallback(() => {
    if (pendingLanguage) {
      switchLanguage(pendingLanguage);
      setPendingLanguage(null);
      setShowLanguageChangeDialog(false);
    }
  }, [pendingLanguage, switchLanguage]);

  const handleSaveAndSwitch = useCallback(() => {
    if (pendingLanguage) {
      switchLanguage(pendingLanguage);
      setPendingLanguage(null);
      setShowLanguageChangeDialog(false);
    }
  }, [pendingLanguage, switchLanguage]);

  // 选择分类
  const selectSection = useCallback(
    (section: FaqSection) => {
      setCurrentSection(section);
      reset({
        title: section?.title || "",
      });
    },
    [reset],
  );

  // 添加分类（追加到当前语言的 content 数组）
  const createSection = useCallback(
    async (title: string) => {
      try {
        setIsLoading(true);
        const newSection: FaqSection = { title, items: [] };
        const nextSections = [...sections, newSection];
        setSections(nextSections);
        selectSection(newSection);
        setIsContentChanged(true);
        return true;
      } finally {
        setIsLoading(false);
      }
    },
    [sections, selectSection],
  );

  // 保存当前分类标题
  const saveSection = useCallback(async () => {
    if (!currentSection) return false;

    try {
      setIsLoading(true);
      const updatedTitle = form.getValues().title;
      const currentIndex = sections.indexOf(currentSection);
      const updatedSection: FaqSection = {
        ...currentSection,
        title: updatedTitle,
      };
      const nextSections = sections.map((s, i) =>
        i === currentIndex ? updatedSection : s,
      );
      setSections(nextSections);
      // 保持与列表相同的对象引用
      setCurrentSection(nextSections[currentIndex] || updatedSection);
      setIsContentChanged(true);
      return true;
    } catch (error) {
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [currentSection, sections, form]);

  // 删除分类
  const deleteSection = useCallback(
    async (section: FaqSection) => {
      try {
        setIsLoading(true);
        const nextSections = sections.filter((s) => s !== section);
        setSections(nextSections);

        if (currentSection === section) {
          if (nextSections.length > 0) {
            selectSection(nextSections[0]);
          } else {
            setCurrentSection(null);
            reset({ title: "" });
          }
        }
        setIsContentChanged(true);
        return true;
      } finally {
        setIsLoading(false);
      }
    },
    [sections, currentSection, reset, selectSection],
  );

  // 处理标题变化
  const handleTitleChange = useCallback(
    (title: string) => {
      form.setValue("title", title, { shouldDirty: true });
      setIsContentChanged(true);
    },
    [form],
  );

  // 添加FAQ项
  const addFaqItem = useCallback(() => {
    if (!currentSection) return;

    const newItem: FaqItem = {
      question: "点击输入问题文本…",
      answer: "点击输入回答文本…",
    };

    const updatedSection: FaqSection = {
      ...currentSection,
      items: [...(currentSection.items || []), newItem],
    };

    const currentIndex = sections.indexOf(currentSection);
    const nextSections = sections.map((s, i) =>
      i === currentIndex ? updatedSection : s,
    );

    setSections(nextSections);
    setCurrentSection(updatedSection);
    setIsContentChanged(true);
  }, [currentSection, sections]);

  // 更新FAQ项
  const updateFaqItem = useCallback(
    (updatedItem: FaqItem, index: number) => {
      if (!currentSection || !currentSection.items) return;

      const updatedItems = [...currentSection.items];
      updatedItems[index] = updatedItem;

      const updatedSection: FaqSection = {
        ...currentSection,
        items: updatedItems,
      };

      const currentIndex = sections.indexOf(currentSection);
      const nextSections = sections.map((s, i) =>
        i === currentIndex ? updatedSection : s,
      );

      setSections(nextSections);
      setCurrentSection(updatedSection);
      setIsContentChanged(true);
    },
    [currentSection, sections],
  );

  // 删除FAQ项
  const deleteFaqItem = useCallback(
    (index: number) => {
      if (!currentSection || !currentSection.items) return;

      const updatedItems = currentSection.items.filter((_, i) => i !== index);

      const updatedSection: FaqSection = {
        ...currentSection,
        items: updatedItems,
      };

      const currentIndex = sections.indexOf(currentSection);
      const nextSections = sections.map((s, i) =>
        i === currentIndex ? updatedSection : s,
      );

      setSections(nextSections);
      setCurrentSection(updatedSection);
      setIsContentChanged(true);
    },
    [currentSection, sections],
  );

  // 外部显式标记“已保存”，用于保存按钮成功后调用
  const markSaved = useCallback(() => {
    setIsContentChanged(false);
    // 提交成功后表单也不再是脏的
    if (currentSection) {
      reset({ title: currentSection.title || "" });
    }
  }, [currentSection, reset]);

  return {
    language,
    sections,
    setSections,
    currentSection,
    isContentChanged,
    setIsContentChanged,
    isLoading,
    showLanguageChangeDialog,
    form,
    handleLanguageChange,
    setShowLanguageChangeDialog,
    handleCancelSwitch,
    handleDiscardChangesAndSwitch,
    handleSaveAndSwitch,
    switchLanguage,
    selectSection,
    createSection,
    saveSection,
    deleteSection,
    handleTitleChange,
    addFaqItem,
    updateFaqItem,
    deleteFaqItem,
    markSaved,
    wwwEndpoint,
    canEdit,
  };
};

const [useSupport, SupportProvider] = createHookedContext(useHook);

export { SupportProvider, useSupport };
