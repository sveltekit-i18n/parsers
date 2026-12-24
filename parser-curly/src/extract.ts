import { createExtractor, createSelectorExtractor } from '@curly-message/parser';
import type { Modifier, Parser, Report } from './types';

export type { Modifier, Parser, Report };

/**
 * Builds the extractor the base library's build-time contract describes, from
 * the same options `parser()` takes. The format's own scanner answers it: what
 * a message expects of its payload is fixed when the message is written, so a
 * catalogue is read for its parameters rather than them being discovered at
 * render time.
 */
export const extractParamsFactory: Parser.ExtractParamsFactory = createExtractor;

/**
 * Builds the selector extractor base's build-time contract describes, from
 * the same options `parser()` takes. The format answers this one too. No
 * selector carries a `fallback`: `default` names no category and also answers
 * an absent value.
 */
export const extractSelectorsFactory: Parser.ExtractSelectorsFactory = createSelectorExtractor;
