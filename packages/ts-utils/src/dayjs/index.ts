import dayjs, { extend } from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat.js';
import isoWeek from 'dayjs/plugin/isoWeek.js';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter.js';
import minMax from 'dayjs/plugin/minMax.js';
import timezone from 'dayjs/plugin/timezone.js';
import utc from 'dayjs/plugin/utc.js';

extend(isSameOrAfter);
extend(isoWeek);
extend(minMax);
extend(utc);
extend(timezone);
extend(customParseFormat);

export = dayjs;
