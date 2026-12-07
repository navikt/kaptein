import { format } from 'date-fns';
import { isDeployedToProd } from '@/lib/environment';

export const ISO_DATE_FORMAT = 'yyyy-MM-dd';
export const ISO_DATE_TIME_FORMAT = 'yyyy-MM-dd HH:mm:ss';
export const ISO_MONTH_FORMAT = 'yyyy-MM';
export const PRETTY_DATE_FORMAT = 'dd.MM.yyyy';

export const NOW = new Date();
export const TODAY = format(NOW, ISO_DATE_FORMAT);
export const START_OF_KABAL_DATE = new Date('2015-01-01');
export const IS_2027_OR_LATER = NOW.getFullYear() >= 2027 || !isDeployedToProd;
