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

function wrapValue(val, isRegex, isNin = false) {
  if (lodash.isArray(val)) {
    if (isNin) {
      return { $nin: val.map((i) => wrapValue(i, isRegex)) };
    }

    return { $in: val.map((i) => wrapValue(i, isRegex)) };
  }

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
    _maxCountLimit: maxCountLimit = 0,
    ...raw
  } = query;

  // reference https://github.com/36node/sketch/blob/master/docs/url.md
  const fieldConditions: Record<string, Array<{ path: any; value: any }>> = {};

  // 收集字段条件，用于处理冲突
  Object.keys(raw).forEach((key) => {
    let val = raw[key];

    // 如果值为 undefined，跳过该属性
    if (val === undefined) return;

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
      const values = lodash.isArray(val) ? val : [val];
      val = { $not: new RegExp(`${values.map((v) => `^${v}`).join("|")}`) };
    } else {
      // `_start`
      match = /(.+)_(start)/.exec(key);
      if (match && match[1]) {
        path = [match[1]];
        const values = lodash.isArray(val) ? val : [val];
        val = new RegExp(`^(${values.join("|")})`);
      }
    }

    // `_scope`
    match = /(.+)_(scope)/.exec(key);
    if (match && match[1]) {
      path = [match[1]];
      val = new RegExp(`^${val}(?:/.*)?$`);
    }

    // `_gt`, `_lt`, `_gte` `_lte` `_ne` `_size`
    match = /(.+)_(gt|lt|gte|lte|ne|size)$/.exec(key);
    if (match && match[1] && match[2]) {
      path = [match[1], `$${match[2]}`];
    }

    // `_nin`
    match = /(.+)_(nin)$/.exec(key);
    let isNin = false;
    if (match && match[1]) {
      isNin = true;
      path = [match[1]];
      if (!lodash.isArray(val)) val = [val];
    }

    if (key === "q") {
      path = "$text";
      val = { $search: val };
    }

    // withDeleted=undefined或'false' 统一在最后处理
    if (key === "withDeleted") {
      return; // 跳过添加到字段条件中
    }

    // 处理 onlyDeleted
    if (key === "onlyDeleted") {
      if (!val) {
        return; // 如果为false/undefined则跳过
      }
      path = ["deleteAt"];
      val = { $exists: true };
    }

    // 收集字段条件
    const fieldPath = lodash.isArray(path) ? path.join(".") : path;
    const wrappedValue = wrapValue(val, isRegex, isNin);

    if (!fieldConditions[fieldPath]) {
      fieldConditions[fieldPath] = [];
    }
    fieldConditions[fieldPath].push({ path, value: wrappedValue });
  });

  // 处理字段冲突，将多个条件合并为 $and
  const filter: Record<string, any> & { $and?: any[] } = {};

  Object.keys(fieldConditions).forEach((fieldPath) => {
    const conditions = fieldConditions[fieldPath];

    if (!conditions || conditions.length === 0) return;

    if (conditions.length === 1) {
      // 只有一个条件，直接设置
      const condition = conditions[0];
      if (condition) {
        const { path, value } = condition;
        lodash.set(filter, path, value);
      }
    } else {
      // 多个条件，使用 $and 组合
      const andConditions: any[] = [];

      conditions.forEach(({ path, value }) => {
        const condition = {};
        lodash.set(condition, path, value);
        andConditions.push(condition);
      });

      if (!filter.$and) {
        filter.$and = andConditions;
      } else {
        filter.$and.push(...andConditions);
      }
    }
  });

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
    // 只有在withDeleted和onlyDeleted都不为true时才排除已删除记录
    if (!filter.$and) {
      filter.deleteAt = { $exists: false };
    } else {
      filter.$and.push({ deleteAt: { $exists: false } });
    }
  }

  return {
    limit: limit ? Number(limit) : 10,
    offset: offset ? Number(offset) : offset,
    sort: sort && !sort.includes("updateAt") ? `${sort} -updateAt` : sort,
    populate: [].concat(embed).concat(expand) as string[],
    select,
    group,
    count,
    filter,
    maxCountLimit,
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

export const genAggGroupId = (group: string[] = []) =>
  ([] as string[]).concat(group).reduce((acc, cur: string) => {
    const match = /(.+)_(hour|day|week|month|year)$/.exec(cur);
    if (match && match[1] && match[2]) {
      return lodash.merge(acc, {
        [match[1]]: getDateGroupId(match[1], match[2]),
      });
    }

    /**
     * 目前只能支持一级嵌套字段，例如
     *
     * `user.name` => `{ user: { name: '$user.name' } }`
     */
    if (cur.includes(".")) {
      const [suc, des] = cur.split(".") as [string, string];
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
