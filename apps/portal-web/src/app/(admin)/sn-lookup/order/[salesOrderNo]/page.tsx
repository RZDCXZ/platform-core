import { Eye } from "@repo/ui/icons";
import Link from "next/link";

import { PageContainer } from "@/components/page-container";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
        <CardContent>
          <div className="text-[14px]">
            请选择订单号 {params.salesOrderNo} 下的设备：
          </div>
          <Table>
            <TableHeader className="bg-gray-100 !text-[14px] !text-black">
              <TableRow>
                <TableHead>设备 SN</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {snList.map((sn) => (
                <TableRow key={sn}>
                  <TableCell>{sn}</TableCell>
                  <TableCell>
                    <Link
                      aria-label="Show sn detail"
                      href={routes.apps.snLookup.order.sn.baseInfo.path(
                        params.salesOrderNo,
                        sn,
                      )}
                    >
                      <Button aria-label="Show partner" color="ghost" size="sm">
                        <Eye className="text-base-content/70" size={24} />
                      </Button>
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </PageContainer>
  );
}

export default SnListPage;
