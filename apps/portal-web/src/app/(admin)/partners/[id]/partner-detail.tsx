"use client";
import { Badge } from "@repo/ui/badge";
import { Card, CardBody } from "@repo/ui/cards";
import {
  Description,
  DescriptionTitle,
  DescriptionContent,
  DescriptionItem,
} from "@repo/ui/description";
import { FilePreview } from "@repo/ui/file-preview";

import type { Partner } from "@/features/partner";
import { getRoleText } from "@/features/role";

function PartnerDetail({ partner }: { partner: Partner }) {
  return (
    <Card>
      <CardBody className="!grid !gap-6 lg:grid-cols-2">
        <Description>
          <DescriptionTitle title="配置信息" />
          <DescriptionContent className="lg:grid-cols-2">
            <DescriptionItem data-cy="partner-name" key="1" label="名称:">
              {partner.name || "--"}
            </DescriptionItem>
            <DescriptionItem
              data-cy="partner-login-ns-key"
              key="2"
              label="登录命名空间:"
            >
              {partner.loginNsKey || "--"}
            </DescriptionItem>
            <DescriptionItem
              data-cy="partner-login-email-domain"
              key="3"
              label="登录邮箱域:"
            >
              {partner.loginEmailDomain || "--"}
            </DescriptionItem>
            <DescriptionItem data-cy="partner-roles" key="4" label="角色范围:">
              {partner.acl?.roles?.length
                ? partner.acl.roles.map((role, index) => (
                    <Badge
                      className="!text-base-content/80 mr-2"
                      key={`role-${index + 1}`}
                      size="md"
                    >
                      {getRoleText(role)}
                    </Badge>
                  ))
                : "--"}
            </DescriptionItem>
            <DescriptionItem
              data-cy="partner-namespaces"
              key="6"
              label="报告的用户范围:"
            >
              {partner.acl?.namespaces?.length
                ? partner.acl.namespaces.map((namespace, index) => (
                    <Badge
                      className="!text-base-content/80 mr-2"
                      key={`namespace-${index + 1}`}
                    >
                      {namespace}
                    </Badge>
                  ))
                : "--"}
            </DescriptionItem>
            <DescriptionItem
              data-cy="partner-products"
              key="7"
              label="产品数据范围:"
            >
              {partner.acl?.products?.length
                ? partner.acl.products.map((product, index) => (
                    <Badge
                      className="!text-base-content/80 mr-2"
                      key={`products-${index + 1}`}
                    >
                      {product}
                    </Badge>
                  ))
                : "--"}
            </DescriptionItem>
          </DescriptionContent>
        </Description>
        <Description>
          <DescriptionTitle title="业务信息" />
          <DescriptionContent className="lg:grid-cols-2">
            <DescriptionItem
              data-cy="partner-full-name"
              key="1"
              label="企业全称:"
            >
              {partner.fullName || "--"}
            </DescriptionItem>
            <DescriptionItem
              data-cy="partner-usci-code"
              key="2"
              label="统一社会信用代码:"
            >
              {partner.usciCode || "--"}
            </DescriptionItem>
            <DescriptionItem
              data-cy="partner-contact-name"
              key="3"
              label="企业联系人:"
            >
              {partner.contactName || "--"}
            </DescriptionItem>
            <DescriptionItem
              data-cy="partner-contact-num"
              key="4"
              label="企业联系方式:"
            >
              {partner.contactNum || "--"}
            </DescriptionItem>
            <DescriptionItem
              data-cy="partner-license-pic"
              key="5"
              label="营业执照:"
            >
              {partner.licensePic ? (
                <FilePreview
                  file={partner.licensePic}
                  thumbnailClassName="!w-48 !h-fit"
                />
              ) : (
                <p className="text-sm text-base-content/80">暂无</p>
              )}
            </DescriptionItem>
          </DescriptionContent>
        </Description>
      </CardBody>
    </Card>
  );
}

export { PartnerDetail };
