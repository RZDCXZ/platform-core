/* eslint-disable @typescript-eslint/no-explicit-any -- 历史遗留问题，暂时忽略 */

import { toUpperSnakeCase } from "@repo/ts-utils/string";
import { isArray } from "lodash";

import { errCodes } from "@/constants";
import { getMyInfo } from "@/features/auth";
import {
  type PermissionCheckDto,
  checkPermission,
  getPermissionsByRoles,
} from "@/lib/route";

export interface MakeActionOptions {
  permission?: Omit<PermissionCheckDto, "userPermissions">; // 执行这个 action 需要对应的权限
  customErrorCodes?: Record<string, string>; // 自定义错误码
}

export interface ActionState<DataType = void> {
  success: boolean;
  message?: string;
  errors?: Record<string, string>;
  data?: DataType;
  errorCode?: string;
}

export function makeAction<DataType = void, Args extends unknown[] = any[]>(
  handler: (...args: Args) => Promise<DataType> | DataType,
  options?: MakeActionOptions,
) {
  async function Hanlder(...args: Args): Promise<ActionState<DataType>> {
    try {
      if (options?.permission) {
        const user = await getMyInfo();
        const hasPermission = checkPermission({
          ...options.permission,
          userPermissions: getPermissionsByRoles(user.roles ?? []),
        });
        if (!hasPermission) {
          return {
            success: false,
            message: "没有权限访问",
            errorCode: "FORBIDDEN",
          };
        }
      }
      const data = await handler(...args);
      return {
        success: true,
        data,
      };
    } catch (err: any) {
      //redirect是通过throw error来实现的，因此不能在这接住他
      if (err.message === "NEXT_REDIRECT") {
        throw err;
      }

      console.error("err", err);

      const result: ActionState<DataType> = {
        message: err.message,
        success: false,
      };

      // 拦截404错误，资源在操作过程中已被删除
      if (err.status === 404 || err.code === "NOT_FOUND") {
        result.message = "资源不存在或已被删除";
        result.errorCode = "NOT_FOUND";
        return result;
      }

      if (err.code) {
        result.errorCode = err.code;
        result.message =
          (options?.customErrorCodes ?? {})[err.code] ||
          errCodes[err.code] ||
          err.message ||
          err.code;
      }

      if (isArray(err.details)) {
        result.errors = result.errors ?? {};
        err.details.forEach((detail: any) => {
          if (detail.message && detail.field) {
            // 对于一些联合索引，可能会有多个字段，这里用逗号分隔，需要分开处理，比如
            /**
             * {
                  "status": 409,
                  "code": "DUPLICATE",
                  "message": "E11000 duplicate key error collection: haivivi-v16.namespaces index: key_1_parent_1 dup key: { key: \"north-cn\", parent: \"bubblepal.haivivi.cn/china\" }",
                  "details": [
                      {
                          "message": "E11000 duplicate key error collection: haivivi-v16.namespaces index: key_1_parent_1 dup key: { key: \"north-cn\", parent: \"bubblepal.haivivi.cn/china\" }",
                          "field": "key,parent"
                      }
                  ]
              }
             */
            const fields = detail.field.split(",");
            result.errorCode = `${err.code}_${toUpperSnakeCase(detail.field)}`;
            fields.forEach((field: string | number) => {
              result.errors![field] =
                (options?.customErrorCodes ?? {})[
                  `${err.code}_${toUpperSnakeCase(detail.field)}`
                ] ||
                errCodes[`${err.code}_${toUpperSnakeCase(detail.field)}`] ||
                detail.message;
            });
          }
        });
      }

      return result;
    }
  }
  return Hanlder;
}
