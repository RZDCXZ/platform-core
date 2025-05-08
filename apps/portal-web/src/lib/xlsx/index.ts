/* eslint-disable @typescript-eslint/no-unsafe-member-access -- 历史遗留问题，暂时不处理  */
/* eslint-disable @typescript-eslint/restrict-plus-operands -- 历史遗留问题，暂时不处理 */
/* eslint-disable @typescript-eslint/no-unsafe-argument -- 历史遗留问题，暂时不处理  */
/* eslint-disable @typescript-eslint/no-unsafe-return -- 历史遗留问题，暂时不处理 */
/* eslint-disable @typescript-eslint/no-unsafe-assignment -- 历史遗留问题，暂时不处理  */
/* eslint-disable @typescript-eslint/no-explicit-any -- 历史遗留问题，暂时不处理 */
import { lodash } from "@repo/ts-utils/lodash";
import * as XLSX from "xlsx";
/**
 * accessorKey: 数据在 API 中的路径，支持数组
 * key: 用于数据上传时，设置不同于 accessorKey 的 key
 */

/**
 * pick as lodash but return flattern object
 * @param {*} obj
 * @param {*} paths
 */
export function pickF(
  obj: Record<string, any>,
  paths: Record<string, any>[] = [],
) {
  const res: Record<string, any> = {};
  for (const key of paths) {
    // eslint-disable-next-line @typescript-eslint/no-base-to-string, @typescript-eslint/restrict-template-expressions -- 历史遗留问题，暂时不处理
    res[`${key}`] = lodash.get(obj, key);
  }
  return res;
}

export const getHeaderDeep: (
  cs: Record<string, any>[],
  deep?: number,
) => any = (cs: Record<string, any>[], deep = 0) =>
  lodash.max(
    cs.map((c) => (c.children ? getHeaderDeep(c.children, deep + 1) : deep)),
  );

export const genHeaderCells = (columns: Record<string, any>[] = []) => {
  const flattenCs: Record<string, any>[] = [];
  const merges: Record<string, any>[] = [];
  const maxDeep = getHeaderDeep(columns);

  const genHeader = (
    cs: Record<string, any>[] = [], // columns
    row = 0, // row iterator
    col = 0, // col iterator
  ) => {
    let currentCol = col;
    let ret: Record<string, any> = {};
    let width = 0;

    cs.forEach((c) => {
      ret[
        XLSX.utils.encode_cell({
          c: currentCol,
          r: row,
        })
      ] = {
        v: c.header,
        t: "s",
      };
      if (c.children) {
        // 如果有children 处理表头横向合并
        const { ret: childrenRet, widthRet } = genHeader(
          c.children,
          row + 1,
          currentCol,
        );
        ret = {
          ...ret,
          ...childrenRet,
        };
        merges.push({
          s: {
            r: row,
            c: currentCol,
          },
          e: {
            r: row,
            c: currentCol + c.children.length + widthRet - 1,
          },
        });
        currentCol += c.children.length + widthRet;
        width++;
      } else {
        // 纵向合并
        if (maxDeep - row > 0) {
          merges.push({
            s: {
              c: currentCol,
              r: row,
            },
            e: {
              c: currentCol,
              r: maxDeep,
            },
          });
        }
        currentCol++;
        flattenCs.push(c);
      }
    });
    return {
      ret,
      widthRet: width,
    };
  };

  const { ret: headerCells } = genHeader(columns);

  headerCells["!merges"] = merges;
  headerCells["!ref"] = XLSX.utils.encode_range({
    s: {
      r: 0,
      c: 0,
    },
    e: {
      r: maxDeep,
      c: flattenCs.length,
    },
  });
  headerCells["!cols"] = flattenCs.map((f) => ({
    wpx: f._width || 50,
  }));

  return {
    headerCells,
    flattenCs,
    maxDeep,
  };
};

function rows2Data(
  flattenCs: Record<string, any>[],
  rows: Record<string, any>[] = [],
) {
  const accessorKeys = flattenCs
    .map((c) => c.accessorKey || c.key || c.id)
    .filter((val) => Boolean(val));
  const fills = flattenCs.map((c) => (lodash.isNil(c._fill) ? "" : c._fill));
  const data = rows
    .map((r) => pickF(r, accessorKeys))
    .map((r) =>
      accessorKeys.map((k, i) => (lodash.isNil(r[k]) ? fills[i] : r[k])),
    );

  return data;
}

export interface writeXlsxProps {
  columns: Record<string, any>[];
  distFile?: string;
  type?: string;
  rows: Record<string, any>[];
  sheetName?: string;
}

export function writeXlsx({
  columns = [],
  distFile = "tmp.xlsx",
  type = "xlsx",
  rows = [],
  sheetName = "Sheet1",
}: writeXlsxProps) {
  const { headerCells: ws, flattenCs, maxDeep } = genHeaderCells(columns);
  const wb = XLSX.utils.book_new();
  const data = rows2Data(flattenCs, rows);
  XLSX.utils.sheet_add_aoa(ws, data, {
    origin: {
      r: maxDeep + 1,
      c: 0,
    },
  });

  XLSX.utils.book_append_sheet(wb, ws, sheetName);

  XLSX.writeFile(wb, distFile, { bookType: type as XLSX.BookType });
}
