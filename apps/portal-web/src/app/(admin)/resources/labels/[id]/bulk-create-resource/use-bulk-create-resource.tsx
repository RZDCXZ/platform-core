"use client";

import { useRouter } from "next/navigation";
import pLimit from "p-limit";
import { useRef, useState } from "react";

import { createResourceWithBaseInfo } from "@/app/(admin)/resources/action";
import type { UpdateFieldDto } from "@/components/data-table";
import type { ResourceLabel } from "@/features/resource-label";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { routes } from "@/lib/route";

import { ResourceCreationState } from "./types";

import type {
  ResourceWithCreationState,
  BulkCreateResourceStage,
} from "./types";

interface HookProp {
  label: ResourceLabel;
  id: string;
}

const limit = pLimit(5);

const useHook = ({ label, id }: HookProp) => {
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

  const handleCreateReource = async (index: number) => {
    const dto = resourcesTobeCreate[index];
    updateState(index, ResourceCreationState.PROCESSING);
    const formData = new FormData();
    formData.append("file", dto.file);
    formData.append("dir", "portal/resources");
    try {
      const uploadResp = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!uploadResp.ok) {
        updateState(index, ResourceCreationState.FAILED);
        return await Promise.reject(new Error("文件上传失败"));
      }
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- The response is parsed from JSON and assigned to a variable
      const uploadData = await uploadResp.json();

      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access -- 忽略
      const fileUrl = uploadData.data.url as string;
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access -- 忽略
      const hash = uploadData.data.hash as string;
      const createResp = await createResourceWithBaseInfo({
        name: dto.name,
        url: fileUrl,
        contentType: dto.contentType,
        labelIds: [label.id],
        partnerId: id,
        key: hash || undefined,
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
    await handleCreateReource(index);
  };

  const handleCreate = async () => {
    setIsLoading(true);
    shouldRedirectRef.current = true;
    try {
      const creationPromises = resourcesTobeCreate.map((dto, index) =>
        limit(() => {
          if (dto.state === ResourceCreationState.SUCCESS) {
            return Promise.resolve();
          }
          return handleCreateReource(index);
        }),
      );

      const results = await Promise.allSettled(creationPromises);
      // 判断是否有失败的请求
      const hasFailed = results.some((result) => result.status === "rejected");

      if (hasFailed) {
        toaster.error("部分资源创建失败");
      } else {
        toaster.success("新建资源成功");
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- 忽略
        if (shouldRedirectRef.current) {
          router.push(
            `${routes.apps.resource.index.path}?labelIds=${label.id}`,
          );
        }
      }
    } catch {
      toaster.error("新建资源失败");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateField = ({ rowIndex, columnId, value }: UpdateFieldDto) => {
    const newList = [...resourcesTobeCreate];
    const row = newList[rowIndex];
    const column = columnId as keyof ResourceWithCreationState;
    const newRow = {
      ...row,
      [column]: value,
      errors: {
        ...row.errors,
        [column]: undefined,
      },
    };
    newList[rowIndex] = newRow;
    setResourcesTobeCreate(newList);
  };

  const handleRemove = (index: number) => {
    setResourcesTobeCreate((prevList) => {
      const newList = [...prevList];
      newList.splice(index, 1);
      return newList;
    });
  };

  return {
    label,
    stage,
    setStage,
    isLoading,
    handleCreate,
    retry,
    handleUpdateField,
    handleRemove,
    resourcesTobeCreate,
    setResourcesTobeCreate,
  };
};

const [useBulkCreateResource, BulkCreateResourceProvider] =
  createHookedContext(useHook);
export { useBulkCreateResource, BulkCreateResourceProvider };
