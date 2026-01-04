import { Metadata } from "next";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { settings } from "@/config";
import {
  PrivacyPolicyPage,
  UserAgreementPage,
} from "@/features/website-content/types";
import { routes } from "@/lib/route";

import {
  listDocumentAction,
  listPrivacyPolicyContentsAction,
  listUserAgreementContentsAction,
} from "./action";
import { PolicyForm } from "./policy-form";
import { PolicyProvider } from "./use-policy";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "官网配置 - 协议设置 - Portal",
};

export default async function Page() {
  const [documentsResult, privacyPolicyResult, userAgreementResult] =
    await Promise.all([
      listDocumentAction({ limit: 1000 }),
      listPrivacyPolicyContentsAction(),
      listUserAgreementContentsAction(),
    ]);

  const documents = documentsResult.success
    ? documentsResult.data?.result || []
    : [];

  const privacyPolicyData = privacyPolicyResult.success
    ? (privacyPolicyResult.data || []).reduce(
        (acc, page) => {
          // 如果当前语言没有数据，或者新数据是 DRAFT 状态，则设置/覆盖
          if (!acc[page.langCode] || page.status === "DRAFT") {
            acc[page.langCode] = page;
          }
          return acc;
        },
        {} as Record<string, PrivacyPolicyPage>,
      )
    : {};

  const userAgreementData = userAgreementResult.success
    ? (userAgreementResult.data || []).reduce(
        (acc, page) => {
          if (!acc[page.langCode] || page.status === "DRAFT") {
            acc[page.langCode] = page;
          }
          return acc;
        },
        {} as Record<string, UserAgreementPage>,
      )
    : {};

  return (
    <PolicyProvider
      documents={documents}
      privacyPolicyData={privacyPolicyData}
      userAgreementData={userAgreementData}
      wwwEndpoint={settings.www.endpoint}
    >
      <ContentContainer
        className="overflow-hidden"
        pageTitle={{
          breadCrumbItems: [
            {
              label: "官网配置",
              path: routes.apps.owc.index.path,
            },
            {
              label: "协议设置",
              active: true,
            },
          ],
        }}
      >
        <PolicyForm />
      </ContentContainer>
    </PolicyProvider>
  );
}
