'use client';

import { FormInput } from '@repo/ui/forms';

import { SearchForm } from '@/components/search-form';

import { usePartners } from './use-partners';

function PartnerSearchBar() {
  const { reset, handleSearch, filterControl } = usePartners();

  const searchColumns = [
    {
      label: '企业名称',
      name: 'name_like',
      renderComponent: (
        <FormInput
          className="w-full !border-0 focus:!outline-0"
          control={filterControl}
          id="name_like"
          name="name_like"
          placeholder="企业名称"
          showClear
          size="sm"
        />
      ),
    },
    {
      label: '企业全称',
      name: 'fullName_like',
      renderComponent: (
        <FormInput
          className="w-full !border-0 focus:!outline-0"
          control={filterControl}
          id="fullName_like"
          name="fullName_like"
          placeholder="企业全称"
          showClear
          size="sm"
        />
      ),
    },
    {
      label: '命名空间',
      name: 'loginNsKey',
      renderComponent: (
        <FormInput
          className="w-full !border-0 focus:!outline-0"
          control={filterControl}
          id="loginNsKey"
          name="loginNsKey"
          placeholder="命名空间"
          showClear
          size="sm"
        />
      ),
    },
    {
      label: '登录邮箱域',
      name: 'loginEmailDomain',
      renderComponent: (
        <FormInput
          className="w-full !border-0 focus:!outline-0"
          control={filterControl}
          id="loginEmailDomain"
          name="loginEmailDomain"
          placeholder="登录邮箱域"
          showClear
          size="sm"
        />
      ),
    },
    {
      label: '企业联系人',
      name: 'contactName',
      renderComponent: (
        <FormInput
          className="w-full !border-0 focus:!outline-0"
          control={filterControl}
          id="contactName"
          name="contactName"
          placeholder="企业联系人"
          showClear
          size="sm"
        />
      ),
    },
    {
      label: '联系方式',
      name: 'contactNum',
      renderComponent: (
        <FormInput
          className="w-full !border-0 focus:!outline-0"
          control={filterControl}
          id="contactNum"
          name="contactNum"
          placeholder="联系方式"
          showClear
          size="sm"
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
    />
  );
}

export default PartnerSearchBar;
