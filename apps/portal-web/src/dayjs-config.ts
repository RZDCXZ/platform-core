import dayjs, { extend, locale } from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import duration from "dayjs/plugin/duration";
import isSameOrAfter from "dayjs/plugin/isSameOrAfter";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import localizedFormat from "dayjs/plugin/localizedFormat";
import relativeTime from "dayjs/plugin/relativeTime";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import weekOfYear from "dayjs/plugin/weekOfYear";

import type { Dayjs } from "dayjs";

import "dayjs/locale/zh-cn";

extend(customParseFormat);
extend(relativeTime);
extend(utc);
extend(duration);
extend(isSameOrAfter);
extend(isSameOrBefore);
extend(timezone);
extend(localizedFormat);
extend(weekOfYear);

dayjs.tz.setDefault("Asia/Shanghai");
locale("zh-cn");

export default dayjs;
export type { Dayjs };
