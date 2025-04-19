import { Select } from 'antd';
import { SelectProps } from 'antd/lib';
import { useEffect, useState } from 'react';

// eslint-disable-next-line import/order, prettier/prettier
import { useScopesList } from '../scope/crud';
import { listPartners } from './service';
import { Partner } from './types';

export function ScopeSelect({ ...props }) {
  const [{ result: partners = [] }] = useScopesList();
  return (
    <Select placeholder="请选择" showSearch optionFilterProp="children" {...props}>
      {partners.map((item) => (
        <Select.Option key={item.id} value={item.name}>
          {item.name}
        </Select.Option>
      ))}
    </Select>
  );
}

interface PartnerSelectProps extends SelectProps {
  valueField?: 'id' | 'loginNsKey';
}
export function PartnerSelect({ valueField = 'id', ...rest }: PartnerSelectProps) {
  const [partners, setPartners] = useState<Partner[]>([]);

  useEffect(() => {
    const fetchPartners = async () => {
      const { result } = await listPartners({ limit: 1000 });
      setPartners(result);
    };

    fetchPartners();
  }, []);

  return (
    <Select placeholder="partner" showSearch optionFilterProp="children" {...rest}>
      {partners.map((item) => (
        <Select.Option key={item.id} value={valueField === 'id' ? item.id : item.loginNsKey} item={item}>
          {item.name}
        </Select.Option>
      ))}
    </Select>
  );
}
