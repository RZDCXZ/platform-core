"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { useRouter } from "next/navigation";
import pLimit from "p-limit";
import { useRef, useState } from "react";

import {
  createResourceWithBaseInfo,
  createResourceWithLabelMerge,
} from "@/app/(admin)/resources/action";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { routes } from "@/lib/route";
import { uploadFileWithTus } from "@/lib/upload/tus-upload";

import { ResourceCreationState } from "./types";

import type {
  ResourceWithCreationState,
  BulkCreateResourceStage,
} from "./types";

interface HookProp {
  id: string;
  initialLabelId?: string;
}

const limit = pLimit(5);

const useHook = ({ id, initialLabelId }: HookProp) => {
  const toaster = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [stage, setStage] = useState<BulkCreateResourceStage>("file-picker");
  const [resourcesTobeCreate, setResourcesTobeCreate] = useState<
    ResourceWithCreationState[]
  >([]);
  const shouldRedirectRef = useRef(true);
  const updateState = (
    index: number,
    state: ResourceCreationState,
    errors?: Record<string, string>,
  ) => {
    if (state === ResourceCreationState.EXISTS) {
      shouldRedirectRef.current = false;
    }
    setResourcesTobeCreate((prevList) => {
      const newList = [...prevList];
      newList[index] = {
        ...newList[index],
        state,
        errors,
      };
      return newList;
    });
  };

  const handleCreateReource = async (url: string, md5: string, index: number) => {
    const dto = resourcesTobeCreate[index];
    updateState(index, ResourceCreationState.PROCESSING);
    if (!url) {
      updateState(index, ResourceCreationState.FAILED);
      return Promise.reject(new Error("上传失败"));
    }
    try {
      // 根据是否有初始标签选择不同的创建策略
      console.log("创建资源:", { name: dto.name, url, contentType: dto.contentType, md5, index });
      const createResp = initialLabelId
        ? await createResourceWithLabelMerge({
            name: dto.name,
            url,
            contentType: dto.contentType,
            labelIds: [initialLabelId],
            partnerId: id,
            key: md5 || undefined,
          })
        : await createResourceWithBaseInfo({
            name: dto.name,
            url,
            contentType: dto.contentType,
            labelIds: [],
            partnerId: id,
            key: md5 || undefined,
          });

      if (createResp.success) {
        updateState(index, ResourceCreationState.SUCCESS);
      } else if (createResp.errors) {
        const errors: Record<string, string> = {};
        Object.entries(createResp.errors).forEach(([errorKey, errMessage]) => {
          errors[errorKey] = errMessage;
        });
        if (createResp.errorCode === "DUPLICATE_PARTNER_KEY") {
          updateState(index, ResourceCreationState.EXISTS, errors);
          return Promise.resolve();
        } else {
          updateState(index, ResourceCreationState.FAILED, errors);
        }
        return await Promise.reject(
          new Error(
            createResp.errorCode === "DUPLICATE_PARTNER_KEY"
              ? "资源已经存在"
              : "创建失败",
          ),
        );
      } else {
        updateState(index, ResourceCreationState.FAILED);
        return await Promise.reject(new Error("创建失败"));
      }
    } catch (error: unknown) {
      if (error instanceof Error && error.message === "资源已经存在") {
        updateState(index, ResourceCreationState.EXISTS);
        return Promise.resolve();
      } else {
        updateState(index, ResourceCreationState.FAILED);
      }
      const errorMessage = error instanceof Error ? error.message : "创建失败";
      return Promise.reject(new Error(errorMessage));
    }
  };

  const retry = async (index: number) => {
    // await handleCreateReource(index);
  };

  const handleCreate = async (executor: (resource: ResourceWithCreationState, index: number) => void) => {
    setIsLoading(true);
    shouldRedirectRef.current = true;
    try {
      // const creationPromises = resourcesTobeCreate.map((dto, index) =>
      //   limit(() => {
      //     if (dto.state === ResourceCreationState.SUCCESS) {
      //       return Promise.resolve();
      //     }
      //     return executor(dto, index);
      //   }),
      // );

      for (let i = 0; i < resourcesTobeCreate.length; i++) {
        const dto = resourcesTobeCreate[i];
        if (dto.state === ResourceCreationState.SUCCESS) {
          continue;
        }
        executor(dto, i);
      }
      // const results = await Promise.allSettled(creationPromises);
      // // 判断是否有失败的请求
      // const hasFailed = results.some((result) => result.status === "rejected");

      // if (hasFailed) {
      //   toaster.error("部分资源创建失败");
      // } else {
      //   toaster.success("新建资源成功");

      //   if (shouldRedirectRef.current) {
      //     if (initialLabelId) {
      //       // router.push(`${routes.apps.resource.byLabel.path(initialLabelId)}`);
      //     } else {
      //       // router.push(`${routes.apps.resource.index.path}`);
      //     }
      //   }
      // }
    } catch {
      toaster.error("新建资源失败");
    } finally {
      setIsLoading(false);
    }
  };

  return {
    stage,
    setStage,
    isLoading,
    handleCreate,
    retry,
    resourcesTobeCreate,
    setResourcesTobeCreate,
    updateState,
    handleCreateReource,
  };
};

const [useBulkCreateResource, BulkCreateResourceProvider] =
  createHookedContext(useHook);
export { useBulkCreateResource, BulkCreateResourceProvider };
