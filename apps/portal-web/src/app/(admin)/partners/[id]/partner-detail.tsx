"use client";

import { Phone } from "lucide-react";

import { DescriptionItem } from "@/components/description";
import { FilePreview } from "@/components/file-preview";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import type { Partner } from "@/features/partner";
import { getRoleText } from "@/features/role";

function PartnerDetail({ partner }: { partner: Partner }) {
  return (
    <div className="grid grid-cols-2 gap-6">
      <Card className="bg-card border-border gap-0 rounded-lg border-[0.5px] pb-5 pt-4 shadow-[0px_1px_2px_-1px_rgba(0,0,0,0.1),0px_1px_3px_0px_rgba(0,0,0,0.1)]">
        <CardTitle className="text-foreground/60 border-separate border-b-[0.5px] px-5 pb-4 text-sm font-medium leading-5">
          配置信息
        </CardTitle>
        <CardContent className="gap-6! !grid px-5 pt-5 lg:grid-cols-2">
          <DescriptionItem
            data-cy="partner-name"
            key="1"
            label="名称"
            className="text-sm"
          >
            {partner.name || "--"}
          </DescriptionItem>
          <DescriptionItem
            data-cy="partner-login-ns-key"
            key="2"
            label="登录命名空间"
            className="text-sm"
          >
            {partner.loginNsKey || "--"}
          </DescriptionItem>
          <DescriptionItem
            data-cy="partner-login-email-domain"
            key="3"
            label="登录邮箱域"
            className="col-span-2 text-sm"
          >
            {partner.loginEmailDomain || "--"}
          </DescriptionItem>
          <DescriptionItem
            data-cy="partner-roles"
            key="4"
            label="角色范围"
            className="col-span-2 text-sm"
          >
            <div className="flex flex-wrap items-center justify-start gap-2">
              {partner.acl?.roles?.length
                ? partner.acl.roles.map((role, index) => (
                    <Badge
                      className="bg-foreground/10 text-foreground rounded-lg font-normal"
                      key={`role-${index + 1}`}
                    >
                      {getRoleText(role)}
                    </Badge>
                  ))
                : "--"}
            </div>
          </DescriptionItem>
          <DescriptionItem
            data-cy="partner-namespaces"
            key="6"
            label="报告的用户范围"
            className="col-span-2 text-sm"
          >
            <div className="flex flex-wrap items-center justify-start gap-2">
              {partner.acl?.namespaces?.length
                ? partner.acl.namespaces.map((namespace, index) => (
                    <Badge
                      className="bg-foreground/10 text-foreground rounded-lg font-normal"
                      key={`namespace-${index + 1}`}
                    >
                      {namespace}
                    </Badge>
                  ))
                : "--"}
            </div>
          </DescriptionItem>
          <DescriptionItem
            data-cy="partner-products"
            key="7"
            label="产品数据范围"
            className="col-span-2 text-sm"
          >
            <div className="flex flex-wrap items-center justify-start gap-2">
              {partner.acl?.products?.length
                ? partner.acl.products.map((product, index) => (
                    <Badge
                      className="bg-foreground/10 text-foreground rounded-lg font-normal"
                      key={`products-${index + 1}`}
                    >
                      {product}
                    </Badge>
                  ))
                : "--"}
            </div>
          </DescriptionItem>
        </CardContent>
      </Card>
      <Card className="bg-card border-border gap-0 rounded-lg border-[0.5px] pb-5 pt-4 shadow-[0px_1px_2px_-1px_rgba(0,0,0,0.1),0px_1px_3px_0px_rgba(0,0,0,0.1)]">
        <CardTitle className="text-foreground/60 border-separate border-b-[0.5px] px-5 pb-4 text-sm font-medium leading-5">
          业务信息
        </CardTitle>
        <CardContent className="gap-6! !grid px-5 pt-5 lg:grid-cols-2">
          <DescriptionItem
            data-cy="partner-full-name"
            key="1"
            label="企业全称"
            className="text-sm"
          >
            {partner.fullName || "--"}
          </DescriptionItem>
          <DescriptionItem
            data-cy="partner-usci-code"
            key="2"
            label="统一社会信用代码"
            className="text-sm"
          >
            {partner.usciCode || "--"}
          </DescriptionItem>
          <DescriptionItem
            data-cy="partner-contact-name"
            key="3"
            label="企业联系人"
            className="text-sm"
          >
            {partner.contactName || "--"}
          </DescriptionItem>
          <DescriptionItem
            data-cy="partner-contact-num"
            key="4"
            label="企业联系方式"
            className="text-sm"
          >
            <div className="flex items-center justify-start gap-0.5">
              {partner.contactNum ? (
                <>
                  <Phone size={16} className="text-primary" />{" "}
                  <span className="text-primary underline underline-offset-2">
                    {partner.contactNum}
                  </span>
                </>
              ) : (
                "--"
              )}
            </div>
          </DescriptionItem>
          <DescriptionItem
            data-cy="partner-license-pic"
            key="5"
            label="营业执照"
            className="text-sm"
          >
            {partner.licensePic ? (
              <FilePreview
                file={partner.licensePic}
                thumbnailClassName="w-[246px]! h-[174px]!"
                className="w-[246px]! h-[174px]!"
              />
            ) : (
              <span className="text-foreground text-sm">暂无</span>
            )}
          </DescriptionItem>
        </CardContent>
      </Card>
    </div>
  );
}

export { PartnerDetail };
