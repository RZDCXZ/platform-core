export type IResponse<D, E = IResponseError> =
  | {
      status: "success";
      // eslint-disable-next-line @typescript-eslint/no-redundant-type-constituents -- 历史遗留问题，暂时忽略
      code: 200 | 201 | 202 | 203 | number;
      data: D;
    }
  | {
      status: "error";
      // eslint-disable-next-line @typescript-eslint/no-redundant-type-constituents -- 历史遗留问题，暂时忽略
      code: 400 | 401 | 402 | 422 | number;
      errors: E;
    };

export type IResponseValidationError = Record<string, string>;
export type IResponseError = string;

export interface IResponsePaginated<D> {
  total: number;
  result: D[];
}
