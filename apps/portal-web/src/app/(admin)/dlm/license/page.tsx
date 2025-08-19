import { lodash } from "@repo/ts-utils/lodash";
import { notFound } from "next/navigation";

import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import { PageTitle } from "@/components/page-title";
import type { ListLicenseImportRecordQuery } from "@/features/license-import-records";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import { listLicenseImportRecordsByPartner } from "./action";
import { LicenseDeleteDialog } from "./license-delete-dialog";
import { LicenseImportDialog } from "./license-import-dialog";
import { LicenseTable } from "./license-table";
import { LicenseProvider } from "./use-license";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "入网管理 - 设备入网管理 - Portal",
};

const toQuery = (
  searchParams: SearchParamsType,
  partnerId: string,
): ListLicenseImportRecordQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  const sort = lodash.isArray(searchParams.sort)
    ? searchParams.sort[0]
    : searchParams.sort;
  return {
    offset,
    limit: limit || 20, // 默认每页20条
    ...searchParams,
    partnerId,
    sort: (sort as ListLicenseImportRecordQuery["sort"]) || "-createAt", // 默认按创建时间倒序排序
  };
};

export default async function LicensePage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const { data: partner } = await getPartnerByCurrentUser();
  if (!partner) {
    return notFound();
  }

  const licenseRecordsResp = await listLicenseImportRecordsByPartner(
    toQuery(searchParams, partner.id),
  );

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "设备入网管理",
            path: routes.apps.dlm.index.path,
          },
          {
            label: "入网管理",
            active: true,
          },
        ]}
      />

      <LicenseProvider
        licenseRecords={licenseRecordsResp.data?.result || []}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        partnerId={partner.id}
        sorting={
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        total={licenseRecordsResp.data?.total || 0}
      >
        <LicenseTable />
        <LicenseImportDialog />
        <LicenseDeleteDialog />
      </LicenseProvider>
    </div>
  );
}
