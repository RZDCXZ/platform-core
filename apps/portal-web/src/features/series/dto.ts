import { Series as BaseSeries } from "@haivivi/pal-sdk-ts-fetch";

import { Series } from "./type";

export const toSeries = (data: BaseSeries): Series => {
  return {
    id: data.id,
    createAt: data.createAt,
    updateAt: data.updateAt,
    seriesCode: data.seriesCode,
    depot: data.depot,
    firmwareMin: data.firmwareMin,
    firmwareEdge: data.firmwareEdge,
  };
};

