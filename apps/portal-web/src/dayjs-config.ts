import type { Dayjs } from "dayjs";
import dayjs, { extend, locale } from "dayjs";
import duration from "dayjs/plugin/duration";
import isSameOrAfter from "dayjs/plugin/isSameOrAfter";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import localizedFormat from "dayjs/plugin/localizedFormat";
import relativeTime from "dayjs/plugin/relativeTime";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";

import "dayjs/locale/zh-cn";

extend(relativeTime);
extend(utc);
extend(duration);
extend(isSameOrAfter);
extend(isSameOrBefore);
extend(timezone);
extend(localizedFormat);

dayjs.tz.setDefault("Asia/Shanghai");
locale("zh-cn");

// eslint-disable-next-line import/no-default-export -- ignore this
export default dayjs;
export type { Dayjs };
