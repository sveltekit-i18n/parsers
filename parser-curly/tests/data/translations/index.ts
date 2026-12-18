import { default as common } from './en/common.json';
import { default as common_cs } from './cs/common.json';
import { default as common_cy } from './cy/common.json';

export default ({
  en: {
    common,
  },
  cs: {
    common: common_cs,
  },
  cy: {
    common: common_cy,
  },
}) as Record<string, any>;
