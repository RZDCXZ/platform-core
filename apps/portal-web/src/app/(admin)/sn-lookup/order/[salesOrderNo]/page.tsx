import { Button } from "@repo/ui/button";
import { Card, CardBody } from "@repo/ui/cards";
import { Eye } from "@repo/ui/icons";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@repo/ui/table";
import Link from "next/link";

import { PageContainer } from "@/components/page-container";
import { listDevice } from "@/features/device";
import { routes } from "@/lib/route";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SN 检索 - Portal",
};

async function SnListPage(props: {
  params: Promise<{ salesOrderNo: string }>;
}) {
  const params = await props.params;
  const { result } = await listDevice({ salesOrderNo: [params.salesOrderNo] });
  const snList = result.map((device) => device.sn);
  return (
    <PageContainer
      breadCrumbItems={[
        {
          label: "SN 检索",
          active: true,
        },
      ]}
      title="订单号检索"
    >
      <Card>
        <CardBody>
          <div className="text-[14px]">
            请选择订单号 {params.salesOrderNo} 下的设备：
          </div>
          <Table size="md">
            <TableHeader className="bg-gray-100 !text-[14px] !text-black">
              <TableHead>
                <div>设备 SN</div>
                <div>操作</div>
              </TableHead>
            </TableHeader>

            <TableBody>
              {snList.map((sn) => (
                <TableRow key={sn}>
                  <div>{sn}</div>
                  <div>
                    <Link
                      aria-label="Show sn detail"
                      href={routes.apps.snLookup.order.sn.baseInfo.path(
                        params.salesOrderNo,
                        sn,
                      )}
                    >
                      <Button
                        aria-label="Show partner"
                        color="ghost"
                        shape="square"
                        size="sm"
                      >
                        <Eye className="text-base-content/70" size={24} />
                      </Button>
                    </Link>
                  </div>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardBody>
      </Card>
    </PageContainer>
  );
}

export default SnListPage;
