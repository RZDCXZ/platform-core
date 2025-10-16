"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";

import { OWCContentType } from "@/app/(admin)/owc/components/owc-content";
import { HomeComment, HomePage } from "@/features/website-content/dto";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import {
  homeCommentSchema,
  HomeCommentSchemaType,
  HomePageSchemaType,
} from "./schema";

interface HookProp {
  data: Record<string, HomePage>;
  previewEndpoint: string;
}

const getDefaultValues = (page?: HomePage): HomePageSchemaType => ({
  feature: page?.feature ?? {
    imageMobileUrls: ["", "", "", ""],
    imageWebUrls: ["", "", "", ""],
  },
  hero: page?.hero ?? [
    { bgImgMobileUrl: "", videoUrl: "", bgVideoWebUrl: "" },
    { bgImgMobileUrl: "", videoUrl: "", bgVideoWebUrl: "" },
  ],
  comments: page?.comments ?? [],
});

const useHook = ({ data, previewEndpoint }: HookProp) => {
  const [language, setLanguage] = useState<string>("zh");
  const [selectedContent, setSelectedContent] = useState<OWCContentType>({
    key: "banner",
    title: "banner",
  });
  const [showLanguageChangeDialog, setShowLanguageChangeDialog] =
    useState(false);
  const [pendingLanguage, setPendingLanguage] = useState<string | null>(null);
  const [showCommentEditDialog, setShowCommentEditDialog] =
    useState<boolean>(false);
  const [currentEditComment, setCurrentEditComment] = useState<
    HomeComment | undefined
  >(undefined);
  const [currentEditIndex, setCurrentEditIndex] = useState<number | null>(null);
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.owc.home.edit],
  });

  const form = useForm<HomePageSchemaType>({
    defaultValues: getDefaultValues(data[language]),
    disabled: !canEdit,
  });

  const { formState, reset, control } = form;
  const {
    fields: commentFields,
    append: appendComment,
    remove: removeComment,
    update: updateComment,
  } = useFieldArray({
    control,
    name: "comments",
  });

  const commentForm = useForm<HomeCommentSchemaType>({
    defaultValues: {},
    resolver: zodResolver(homeCommentSchema),
  });

  // 切换语言
  const switchLanguage = useCallback(
    (newLang: string) => {
      reset(getDefaultValues(data[newLang]));
      setLanguage(newLang);
    },
    [data, reset],
  );

  // 用户请求切换语言
  const handleLanguageChange = useCallback(
    (newLang: string) => {
      if (newLang === language) return;

      if (formState.isDirty) {
        setPendingLanguage(newLang);
        setShowLanguageChangeDialog(true);
      } else {
        switchLanguage(newLang);
      }
    },
    [language, formState.isDirty, switchLanguage],
  );

  const handleCancelSwitch = useCallback(() => {
    setPendingLanguage(null);
    setShowLanguageChangeDialog(false);
  }, []);

  // 放弃修改 或 保存后切换
  const confirmSwitch = useCallback(() => {
    if (pendingLanguage) {
      switchLanguage(pendingLanguage);
      setPendingLanguage(null);
      setShowLanguageChangeDialog(false);
    }
  }, [pendingLanguage, switchLanguage]);

  const handleAddComment = () => {
    commentForm.reset({
      type: "",
      name: "",
      content: "",
      imageUrl: "",
      imageCircle: true,
    });
    setCurrentEditComment(undefined);
    setCurrentEditIndex(null);
    setShowCommentEditDialog(true);
  };

  const handleEditComment = (index: number, comment: HomeComment) => {
    commentForm.reset({
      type: comment.type,
      name: comment.name,
      content: comment.content,
      imageUrl: comment.imageUrl,
      imageCircle: comment.imageCircle,
    });
    setCurrentEditComment(comment);
    setCurrentEditIndex(index);
    setShowCommentEditDialog(true);
  };

  const handleDeleteComment = (index: number) => {
    removeComment(index);
  };

  const handleCancelEditComment = () => {
    setCurrentEditComment(undefined);
    setCurrentEditIndex(null);
    setShowCommentEditDialog(false);
  };

  const handleSaveEditComment = async () => {
    const isValid = await commentForm.trigger();
    if (!isValid) return;
    const values = commentForm.getValues();

    if (currentEditIndex !== null) {
      // 编辑模式：更新现有评价
      updateComment(currentEditIndex, values);
    } else {
      // 新增模式：添加新评价
      appendComment(values);
    }

    setCurrentEditComment(undefined);
    setCurrentEditIndex(null);
    setShowCommentEditDialog(false);
  };

  return {
    language,
    currentData: data[language],
    form,
    switchLanguage,
    handleLanguageChange,
    handleCancelSwitch,
    handleDiscardChangesAndSwitch: confirmSwitch,
    handleSaveAndSwitch: confirmSwitch,
    showLanguageChangeDialog,
    setShowLanguageChangeDialog,
    selectedContent,
    setSelectedContent,
    showCommentEditDialog,
    setShowCommentEditDialog,
    handleAddComment,
    handleEditComment,
    handleDeleteComment,
    handleCancelEditComment,
    handleSaveEditComment,
    currentEditComment,
    currentEditIndex,
    commentFields,
    commentForm,
    previewEndpoint,
    canEdit,
  };
};

const [useHome, HomeProvider] = createHookedContext(useHook);

export { HomeProvider, useHome };
