import { lodash } from "@repo/ts-utils/lodash";
import mongoose, { Schema } from "mongoose";
import mongooseHidden from "mongoose-hidden";

export function helper(schema: Schema): Schema {
  schema.set("toJSON", { virtuals: true });
  schema.set("toObject", { virtuals: true });
  schema.set("timestamps", {
    createdAt: "createAt",
    updatedAt: "updateAt",
  });
  schema.plugin(
    mongooseHidden({
      hidden: { _id: true },
    }),
  );
  return schema;
}

function wrapValue(val, isRegex) {
  if (lodash.isArray(val))
    return { $in: val.map((i) => wrapValue(i, isRegex)) };
  if (lodash.isNil(val) || typeof val !== "string") return val;
  val = val.trim();
  if (val && isRegex) {
    // eslint-disable-next-line no-useless-escape -- 历史遗留问题，暂时不删除
    return new RegExp(val.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&"), "i");
  }

  switch (val.toLowerCase()) {
    case "*":
      val = { $ne: [] };
      break;
    case "none":
      val = { $eq: [] };
      break;
    default:
  }

  return val;
}

export function buildMongooseQuery(query) {
  const {
    _limit: limit,
    _offset: offset,
    _sort: sort,
    _select: select,
    _group: group,
    _count: count,
    _embed: embed = [],
    _expand: expand = [],
    ...raw
  } = query;

  // reference https://github.com/36node/sketch/blob/master/docs/url.md
  const filter = Object.keys(raw).reduce((acc, key) => {
    let val = raw[key];

    // 如果值为 undefined，跳过该属性
    if (val === undefined) return acc;

    // 处理一下布尔值
    if (val === "false") val = false;
    if (val === "true") val = true;

    let path = key === "id" ? "_id" : [key];
    let isRegex = false;

    // `_exists`
    if (key.endsWith("_exists")) {
      path = [key.slice(0, -7), "$exists"];
    }

    // `_like _not`
    let match = /(.+)_(like|not)/.exec(key);
    if (match && match[1]) {
      path = [match[1]];
      isRegex = true;
    }

    // `_not_start`
    match = /(.+)_not_start/.exec(key);
    if (match && match[1]) {
      path = [match[1]];
      const values = Array.isArray(val) ? val : [val];
      val = { $not: new RegExp(`${values.map((v) => `^${v}`).join("|")}`) };
    } else {
      // `_start`
      match = /(.+)_(start)/.exec(key);
      if (match && match[1]) {
        path = [match[1]];
        const values = Array.isArray(val) ? val : [val];
        val = new RegExp(`^(${values.join("|")})`);
      }
    }

    // `_gt`, `_lt`, `_gte` `_lte` `_ne` `_size`
    match = /(.+)_(gt|lt|gte|lte|ne|size)$/.exec(key);
    if (match && match[1]) {
      path = [match[1], `$${match[2]}`];
    }

    if (key === "q") {
      path = "$text";
      val = { $search: val };
    }

    // withDeleted=undefined或'false' 统一在最后处理
    if (key === "withDeleted") {
      return acc;
    }

    // onlyDeleted
    if (key === "onlyDeleted") {
      if (!val) {
        return acc;
      }
      path = "deleteAt";
      val = { $exists: true };
    }

    return lodash.set(acc, path, wrapValue(val, isRegex));
  }, {});

  /**
   * 统一在最后处理withDeleted为undefined或false的情况
   * withDeleted=undefined或'false'设置会被onlyDeleted='true'覆盖
   */
  const withDeleted = lodash.get(raw, "withDeleted");
  const onlyDeleted = lodash.get(raw, "onlyDeleted");
  if (
    (withDeleted === undefined || withDeleted === "false") &&
    (onlyDeleted === undefined || onlyDeleted === "false")
  ) {
    lodash.set(filter, "deleteAt", { $exists: false });
  }

  return {
    limit: limit ? Number(limit) : limit,
    offset: offset ? Number(offset) : offset,
    sort,
    populate: [].concat(embed).concat(expand) as string[],
    select,
    group,
    count,
    filter,
  };
}

const getDateGroupId = (field, scope) => {
  switch (scope) {
    case "year":
      return {
        year: {
          $year: {
            date: `$${field}`,
            timezone: "+08:00",
          },
        },
      };
    case "month":
      return {
        month: {
          $month: {
            date: `$${field}`,
            timezone: "+08:00",
          },
        },
      };
    case "week":
      return {
        week: {
          $week: {
            date: `$${field}`,
            timezone: "+08:00",
          },
        },
      };
    case "day":
      return {
        day: {
          $dayOfMonth: {
            date: `$${field}`,
            timezone: "+08:00",
          },
        },
      };
    case "hour":
      return {
        hour: {
          $hour: {
            date: `$${field}`,
            timezone: "+08:00",
          },
        },
      };
  }
};

export const unWindGroupId = (groupId) => {
  const result: any = {};
  Object.keys(groupId).forEach((key) => {
    result[key] = `$_id.${key}`;
  });
  return result;
};

export const genAggGroupId = (group = []) =>
  [].concat(group).reduce((acc, cur) => {
    const match = /(.+)_(hour|day|week|month|year)$/.exec(cur);
    if (match && match[1]) {
      return lodash.merge(acc, {
        [match[1]]: getDateGroupId(match[1], match[2]),
      });
    }

    /**
     * 目前只能支持一级嵌套字段，例如
     *
     * `user.name` => `{ user: { name: '$user.name' } }`
     */
    // @ts-expect-error -- 历史遗留问题，暂时忽略
    if (cur.includes(".")) {
      // @ts-expect-error -- 历史遗留问题，暂时忽略
      const [suc, des] = cur.split(".");
      return {
        ...acc,
        [suc]: { [des]: `$${cur}` },
      };
    }

    return {
      ...acc,
      [cur]: `$${cur}`,
    };
  }, {});

export const transformDate = (query, path) => {
  const val = lodash.get(query, path);
  if (val) {
    lodash.set(query, path, new Date(val));
  }
};

export const transformObjectId = (query, path) => {
  const val = lodash.get(query, path);
  if (val) {
    lodash.set(query, path, new mongoose.Types.ObjectId(val));
  }
};

export const genSort = (sort: string | string[]): Record<string, 1 | -1> => {
  if (lodash.isArray(sort)) {
    return (sort as string[]).reduce(
      (acc, cur) => ({
        ...acc,
        ...genSort(cur),
      }),
      {},
    );
  }

  const sortStr = sort as string;
  if (sortStr.startsWith("-")) {
    return { [sortStr.slice(1)]: -1 };
  }
  return { [sortStr]: 1 };
};
