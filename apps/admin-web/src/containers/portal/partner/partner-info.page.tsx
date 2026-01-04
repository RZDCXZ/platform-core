import { Card, Descriptions, Flex, Image } from "antd";
import { isArray } from "lodash";
import { useOutletContext } from "react-router-dom";

import { OutletContextData } from "./type";

function PartnerInfoPage() {
  const { partner } = useOutletContext<OutletContextData>();
  return (
    <>
      <Card title="基本信息">
        <Flex justify="space-between" gap={48}>
          <Descriptions
            style={{
              flexGrow: 1,
            }}
            column={3}
            items={[
              {
                key: "6",
                label: "partner ID",
                children: partner?.id || "--",
                span: 3,
              },
              {
                key: "0",
                label: "Login Ns Key",
                children: partner?.loginNsKey || "--",
                span: 3,
              },
              {
                key: "1",
                label: "Login Email Domain",
                children: partner?.loginEmailDomain || "--",
                span: 3,
              },
              {
                key: "2",
                label: "角色范围",
                children: isArray(partner?.acl?.roles) ? partner?.acl?.roles.join("; ") : "--",
                span: 3,
              },
              {
                key: "4",
                label: "报告的用户范围",
                children: isArray(partner?.acl?.namespaces) ? partner?.acl?.namespaces.join("; ") : "--",
                span: 3,
              },
              {
                key: "5",
                label: "产品数量范围",
                children: isArray(partner?.acl?.products) ? partner?.acl?.products.join("; ") : "--",
                span: 3,
              },
            ]}
          />
        </Flex>
      </Card>
      <div style={{ marginTop: 24 }} />
      <Card title="业务信息">
        <Flex justify="space-between" gap={48}>
          <Descriptions
            style={{
              flexGrow: 1,
            }}
            column={3}
            items={[
              {
                key: "0",
                label: "企业全称",
                children: partner?.fullName || "--",
                span: 3,
              },
              {
                key: "1",
                label: "统一社会信用代码",
                children: partner?.usciCode || "--",
                span: 3,
              },
              {
                key: "2",
                label: "企业联系人",
                children: partner?.contactName || "--",
                span: 3,
              },
              {
                key: "3",
                label: "联系方式",
                children: partner?.contactNum || "--",
                span: 3,
              },
              {
                key: "4",
                label: "营业执照",
                children: <Image className="fit-contain" width={150} height={200} src={partner?.licensePic} />,
                span: 3,
              },
            ]}
          />
        </Flex>
      </Card>
    </>
  );
}

export default PartnerInfoPage;
