import type { UserFigurineToken } from "./type";
import type { UserFigurineToken as BaseUserFigurineToken } from "@haivivi/pal-sdk-ts-fetch";

// UFT 状态选项
export const stateOptions = [
  { label: "idle", value: "0.0.0" },
  { label: "pending", value: "0.0.10" },
  { label: "transfering", value: "0.0.20" },
];

/**
 * 转换 userFigurineToken
 * @param uft - sdk 中的 userFigurineToken
 * @returns userFigurineToken
 */
export function toUserFigurineToken(
  uft: BaseUserFigurineToken,
): UserFigurineToken {
  return {
    nickname: uft.nickname,
    state: uft.state,
    owner: uft.owner,
    transferringTo: uft.transferringTo,
    withdrawableAfter: uft.withdrawableAfter,
    id: uft.id,
    createAt: uft.createAt,
    updateAt: uft.updateAt,
    createBy: uft.createBy,
    updateBy: uft.updateBy,
    figurine: uft.figurine,
    figurineCard: uft.figurineCard,
    obtainAt: uft.obtainAt,
    startTransferAt: uft.startTransferAt,
    transferUnlockAt: uft.transferUnlockAt,
  };
}
