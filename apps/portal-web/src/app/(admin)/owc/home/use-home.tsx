"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";

import { HomeComment, HomePage } from "@/features/website-content/dto";
import { createHookedContext } from "@/hooks/create-hooked-context";

import {
  homeCommentSchema,
  HomeCommentSchemaType,
  HomePageSchemaType,
} from "./schema";

interface HookProp {
  data: Record<string, HomePage>;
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

const useHook = ({ data }: HookProp) => {
  const [language, setLanguage] = useState<string>("zh");
  const [showLanguageChangeDialog, setShowLanguageChangeDialog] =
    useState(false);
  const [pendingLanguage, setPendingLanguage] = useState<string | null>(null);
  const [showCommentEditDialog, setShowCommentEditDialog] =
    useState<boolean>(false);
  const [currentEditComment, setCurrentEditComment] = useState<
    HomeComment | undefined
  >(undefined);

  const form = useForm<HomePageSchemaType>({
    defaultValues: getDefaultValues(data[language]),
  });

  const { formState, reset, control } = form;
  const { fields: commentFields, append: appendComment } = useFieldArray({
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
      imageCircle: false,
    });
    setShowCommentEditDialog(true);
  };

  const handleCancelEditComment = () => {
    setCurrentEditComment(undefined);
    setShowCommentEditDialog(false);
  };

  const handleSaveEditComment = async () => {
    const isValid = await commentForm.trigger();
    if (!isValid) return;
    const values = commentForm.getValues();
    appendComment(values);

    setCurrentEditComment(undefined);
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
    showCommentEditDialog,
    setShowCommentEditDialog,
    handleAddComment,
    handleCancelEditComment,
    handleSaveEditComment,
    currentEditComment,
    commentFields,
    commentForm,
  };
};

const [useHome, HomeProvider] = createHookedContext(useHook);

export { HomeProvider, useHome };
