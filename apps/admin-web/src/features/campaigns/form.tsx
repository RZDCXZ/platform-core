import { Select } from "antd";
import { SelectProps } from "antd/lib";

import { useCampaignsList } from "./crud";

/**
 * gtm标签选择器
 * @param props SelectProps
 * @returns
 */
export function GtmLabelsSelect(props: SelectProps) {
  return <Select placeholder="gtm 标记" showSearch {...props} options={[]} mode="tags" />;
}

/**
 * 促销选择器
 * @param props SelectProps
 * @returns
 */
export function CampaignSelect(props: SelectProps) {
  const [{ result: campaigns = [] }] = useCampaignsList({ _limit: 1000 });
  return (
    <Select placeholder="促销" showSearch optionFilterProp="children" {...props}>
      {campaigns.map((item) => (
        <Select.Option key={item.id} value={item.id}>
          {item.name}
        </Select.Option>
      ))}
    </Select>
  );
}
