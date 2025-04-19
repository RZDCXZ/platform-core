import { PlanChannel, PlanType } from '@haivivi/pal-sdk-ts';
import type { SelectProps } from 'antd';
import { Select } from 'antd';
import { isEmpty } from 'lodash';

import { planChannelUiList, planPeriodUiList, planTypeUiList, usePlanList } from './crud';

/**
 * 套餐支付渠道选择
 * @param props SelectProps
 * @returns
 */
export function PlanChannelSelect(props: SelectProps) {
  return (
    <Select placeholder="支付渠道" {...props}>
      {planChannelUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}

/**
 * 套餐时长选择
 * @param props SelectProps
 * @returns
 */
export function PlanPeriodSelect(props: SelectProps) {
  return (
    <Select placeholder="套餐时长" {...props}>
      {planPeriodUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}

/**
 * 套餐类型选择
 * @param props SelectProps
 * @returns
 */
export function PlanTypeSelect(props: SelectProps) {
  return (
    <Select placeholder="套餐类型" {...props}>
      {planTypeUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}

export interface PlanSelectProps extends SelectProps {
  type?: PlanType;
  channels?: PlanChannel[];
}

/**
 * 套餐选择
 * @param props SelectProps
 * @returns
 */
export function PlanSelect(props: PlanSelectProps) {
  const [{ result: plans = [] }] = usePlanList({
    _limit: 1000,
    ...(props.type && { type: props.type }),
    ...(!isEmpty(props.channels) && { channels: props.channels }),
  });

  return (
    <Select {...props}>
      {plans.map((item) => (
        <Select.Option key={item.id} value={item.id} item={item}>
          {item.name}
        </Select.Option>
      ))}
    </Select>
  );
}
