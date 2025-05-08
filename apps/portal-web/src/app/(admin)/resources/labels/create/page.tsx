import { getPartnerId } from "@/app/(admin)/resources/labels/action";
import { getLoginUserInfo } from "@/app/action";
import { PageContainer } from "@/components/page-container";
import type { User } from "@/features/user";
import { routes } from "@/lib/route";

import { CreateResourceLabel } from "./create-resource-label";
import { CreateResourceLabelProvider } from "./use-create-resource-label";

export default async function CreateResourceLabelPage() {
  const { data: user = {} as User } = await getLoginUserInfo();
  const { data: result } = await getPartnerId(user.scope);
  const id = result?.id || "";
  return (
    <PageContainer
      breadCrumbItems={[
        {
          label: "资源管理",
          path: routes.apps.resource.index.path,
        },
        {
          label: "标签",
          active: true,
        },
        {
          label: "新建标签",
          active: true,
        },
      ]}
      title="新建标签"
    >
      <CreateResourceLabelProvider id={id}>
        <CreateResourceLabel />
      </CreateResourceLabelProvider>
    </PageContainer>
  );
}
