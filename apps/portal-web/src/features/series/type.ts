export type Series = {
  id: string;
  seriesCode: number;
  depot: string;
  firmwareMin?: string;
  firmwareEdge?: string;
  createAt?: Date;
  updateAt?: Date;
};

export interface CreateSeriesDto {
  seriesCode: number;
  depot: string;
  firmwareMin?: string;
  firmwareEdge?: string;
}

export type UpdateSeriesDto = {
  seriesCode?: number;
  depot?: string;
  firmwareMin?: string;
  firmwareEdge?: string;
};

export interface ListSeriesQuery {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  depot?: string;
  firmwareEdge?: string;
  firmwareMin?: string;
  id?: Array<string>;
  seriesCode?: number;
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
}
