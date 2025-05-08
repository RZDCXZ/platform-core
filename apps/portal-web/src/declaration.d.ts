import {
  type ApexGrid as ApexGridType,
  type ApexStroke as ApexStrokeType,
} from "apexcharts";

declare module "nice-select2";

declare module "apexcharts" {
  // eslint-disable-next-line @typescript-eslint/no-redundant-type-constituents -- 历史遗留问题
  type ApexGrid = ApexGridType & {
    strokeDashArray?: number | number[];
  };
  // eslint-disable-next-line @typescript-eslint/no-redundant-type-constituents -- 历史遗留问题
  type ApexStroke = ApexStrokeType & {
    dashArray: number | number[];
  };
}
