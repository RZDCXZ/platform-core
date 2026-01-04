import { Cascader, CascaderProps } from "antd";
import { padEnd } from "lodash";

import { areaList, useCascaderAreaData } from "./data";

export type DistrictSelectProps = CascaderProps & {};

export function DistrictSelect(props: DistrictSelectProps) {
  const data = useCascaderAreaData();
  // @ts-ignore
  return <Cascader placeholder="所在地区" changeOnSelect expandTrigger="hover" options={data} {...props} />;
}

export function toDistrictLabels(value: string) {
  const labels: string[] = [];
  if (!value) {
    return labels;
  }
  value = value.toString();

  const province = areaList.province_list[padEnd(value.slice(0, 2), 6, "0")];
  if (province) {
    labels.push(province);
  }

  const city = areaList.city_list[padEnd(value.slice(0, 4), 6, "0")];
  if (city) {
    labels.push(city);
  }

  const county = areaList.county_list[value];
  if (county) {
    labels.push(county);
  }

  return labels;
}

export function DistrictLabel(props: { value: string }) {
  const labels = toDistrictLabels(props.value);
  return <>{labels.join(",")}</>;
}
