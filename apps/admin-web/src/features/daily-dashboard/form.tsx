import { Select, SelectProps } from 'antd';

import { useDeviceSeriesList } from '../device-series';

export function DeviceSeriesNoSelect(props: SelectProps) {
  const [{ result: series = [] }] = useDeviceSeriesList({ _limit: 1000 });

  return (
    <Select
      placeholder="系列"
      showSearch
      mode="tags"
      allowClear
      tokenSeparators={[',']}
      onInputKeyDown={(e) => {
        // 允许退格键和数字键
        if (!/^\d$/.test(e.key) && e.key !== 'Backspace') {
          e.preventDefault();
        }
      }}
      {...props}
      options={series.map((item) => ({
        label: item.seriesNo,
        value: item.seriesNo,
      }))}
    />
  );
}
