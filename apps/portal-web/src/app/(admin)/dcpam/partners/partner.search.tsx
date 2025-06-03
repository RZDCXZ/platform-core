"use client";

import { usePartners } from "@/app/(admin)/dcpam/partners/use-partners";
import { FormInput } from "@/components/forms/input";
import { searchFormInputClassName } from "@/components/forms/input/class.ts";
import { SearchForm } from "@/components/search-form";

function PartnerSearchBar() {
  const { reset, handleSearch, filterForm } = usePartners();

  const searchColumns = [
    {
      label: "企业名称",
      name: "name_like",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="name_like"
          name="name_like"
          placeholder="企业名称"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "企业全称",
      name: "fullName_like",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="fullName_like"
          name="fullName_like"
          placeholder="企业全称"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "命名空间",
      name: "loginNsKey",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="loginNsKey"
          name="loginNsKey"
          placeholder="命名空间"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "登录邮箱域",
      name: "loginEmailDomain",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="loginEmailDomain"
          name="loginEmailDomain"
          placeholder="登录邮箱域"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "企业联系人",
      name: "contactName",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="contactName"
          name="contactName"
          placeholder="企业联系人"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
    {
      label: "联系方式",
      name: "contactNum",
      renderComponent: (
        <FormInput
          control={filterForm.control}
          id="contactNum"
          name="contactNum"
          placeholder="联系方式"
          allowClear
          classNames={searchFormInputClassName}
        />
      ),
    },
  ];

  return (
    <SearchForm
      columns={searchColumns}
      isLoading={false}
      onReset={reset}
      onSearch={handleSearch}
      form={filterForm}
    />
  );
}

export default PartnerSearchBar;
