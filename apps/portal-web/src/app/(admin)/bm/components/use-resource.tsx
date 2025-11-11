"use client";

import { createMaterialResourceAction } from "@/app/(admin)/bm/action";
import { useMaterial } from "@/app/(admin)/bm/context";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";

const useHook = () => {
  const { currentMaterial, setCurrentMaterial } = useMaterial();
  const toaster = useToast();

  // 创建资源
  const handleCreateResource = async (name: string, url: string) => {
    if (!currentMaterial) return;
    try {
      const response = await createMaterialResourceAction(currentMaterial.id, {
        url,
        name,
      });
      if (response.success) {
        toaster.success("资源创建成功");
        setCurrentMaterial((pre) => ({
          ...pre!,
          resources: [...pre!.resources, response.data!],
        }));
      } else if (response.errors) {
        Object.entries(response.errors).forEach(([key, value]) => {
          toaster.error(`${key}: ${value}`);
        });
      } else {
        toaster.error(response.message || "资源创建失败");
      }
    } catch (error) {
      toaster.error("创建资源时发生错误");
    }
  };

  return {
    handleCreateResource,
  };
};

const [useResource, ResourceProvider] = createHookedContext(useHook);
export { ResourceProvider, useResource };
