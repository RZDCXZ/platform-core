import { Reseller } from "@haivivi/pms-sdk-ts";
import { Empty, Select, SelectProps } from "antd";
import { useState } from "react";

import { useApi } from "src/lib/react-api";
import { pms } from "src/services";

export function ResellerSelect(props: SelectProps) {
  const [, listReseller] = useApi(pms.listReseller);
  const [value, setValue] = useState<Reseller[]>([]);

  const handleSearch = (input) => {
    if (!input) {
      setValue([]);
      return;
    }
    listReseller({ name_like: input }).then((res) => setValue(res));
  };

  return (
    <Select
      showSearch
      suffixIcon={null}
      filterOption={null}
      optionFilterProp="children"
      onSearch={handleSearch}
      onClear={() => {
        setValue([]);
      }}
      allowClear
      notFoundContent={<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="找不到该经销商" />}
      {...props}
    >
      {value &&
        value.map((item) => (
          <Select.Option key={item.id} value={item.id}>
            {item.name}
          </Select.Option>
        ))}
    </Select>
  );
}
