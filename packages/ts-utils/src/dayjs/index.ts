import dayjs, { extend } from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat.js';
import duration from 'dayjs/plugin/duration';
import isoWeek from 'dayjs/plugin/isoWeek.js';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter.js';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import localizedFormat from 'dayjs/plugin/localizedFormat';
import minMax from 'dayjs/plugin/minMax.js';
import relativeTime from 'dayjs/plugin/relativeTime';
import timezone from 'dayjs/plugin/timezone.js';
import utc from 'dayjs/plugin/utc.js';

import 'dayjs/locale/zh-cn';

extend(relativeTime);
extend(utc);
extend(duration);
extend(isSameOrAfter);
extend(isSameOrBefore);
extend(timezone);
extend(localizedFormat);
extend(isSameOrAfter);
extend(isoWeek);
extend(minMax);
extend(utc);
extend(timezone);
extend(customParseFormat);

export = dayjs;
