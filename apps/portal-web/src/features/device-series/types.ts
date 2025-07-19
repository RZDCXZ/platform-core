export interface DeviceSeries {
  seriesName: string;
  seriesNo: number;
  bu: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
}

export interface ListDeviceSeriesQuery {
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  bu?: string;
  id?: string[];
  seriesName?: string;
  seriesName_like?: string;
  seriesNo?: number[];
}

export interface ListDeviceSeriesByPolicyQuery extends ListDeviceSeriesQuery {
  scope: string[];
}
