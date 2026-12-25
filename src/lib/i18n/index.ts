import { en, type Messages } from './en';
import { ms } from './ms';

export type Lang = 'en' | 'ms';
export type { Messages };

export const dictionaries: Record<Lang, Messages> = { en, ms };
