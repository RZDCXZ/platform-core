/**
 * Api Error
 */

import { Form, Select, SelectProps } from 'antd';

import { validateInteger } from 'src/lib/validate';

import { useDeviceSeriesList } from './crud';

export const deviceSeriesApiErrorMap: { [key: string]: { [key: string]: string } } = {
  DUPLICATE: {
    seriesName: '设备系列名不可重复',
    bu: '设备系列名不可重复',
    seriesNo: '模型/系列编号已存在',
  },
};

/**
 * 设备销售渠道选择
 * @param props DeviceSeriesSelectProps
 * @returns
 */
export function DeviceSeriesSelect(props: SelectProps) {
  const [{ result: series = [] }] = useDeviceSeriesList({ _limit: 1000 });
  return (
    <Select placeholder="设备模型/系列" showSearch optionFilterProp="children" {...props}>
      {series.map((item) => (
        <Select.Option key={item.id} value={item.id} item={item}>
          {item.seriesName}
        </Select.Option>
      ))}
    </Select>
  );
}

/**
 * 设备销售渠道选择 (选择编码)
 * @param props SelectProps
 * @returns
 */
export function DeviceSeriesNoSelect(props: SelectProps) {
  const [{ result: series = [] }] = useDeviceSeriesList({ _limit: 1000 });
  return (
    <Select
      placeholder="设备模型/系列"
      showSearch
      {...props}
      options={series.map((item) => ({ label: item.seriesNo, value: item.seriesNo }))}
    />
  );
}
interface SeriesSelectProps extends Omit<SelectProps, 'onChange'> {
  name?: string;
  initialValue?: string;
  onBlur?: () => void;
  onChange?: (value: any) => void;
  required?: boolean;
}
export function SeriesSelect(props: SeriesSelectProps) {
  const [form] = Form.useForm();
  const [{ result: series = [] }] = useDeviceSeriesList({ _limit: 1000 });
  const handleBlur = () => {
    if (props.onBlur) {
      form
        .validateFields(['series'])
        .then(() => {
          props.onBlur();
        })
        .catch((error) => {
          console.error('校验失败');
        });
    }
  };

  const rules = [];
  if (props.required) {
    rules.push({ required: true, message: '请选择系列' });
  }
  rules.push({ validator: validateInteger, message: '请输入整数' });

  return (
    <Form form={form} initialValues={{ series: props.initialValue }}>
      <Form.Item name="series" rules={rules}>
        <Select
          placeholder="系列"
          showSearch
          {...props}
          options={series.map((item) => ({ label: item.seriesNo, value: item.seriesNo }))}
          onBlur={handleBlur}
        />
      </Form.Item>
    </Form>
  );
}
