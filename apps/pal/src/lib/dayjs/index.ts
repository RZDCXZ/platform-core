import dayjs, { extend } from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek.js";
import isSameOrAfter from "dayjs/plugin/isSameOrAfter.js";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import minMax from "dayjs/plugin/minMax.js";
import timezone from "dayjs/plugin/timezone.js";
import utc from "dayjs/plugin/utc.js";

extend(utc);
extend(timezone);
extend(minMax);
extend(isoWeek);
extend(isSameOrAfter);
extend(isSameOrBefore);

export { dayjs };
