# Benchmark

What `node bench/run.mjs --all` measured on the parsers of this repository, beside each other in one run on one machine; `bench-all.yml` writes it again after every release of one. It measures the tree as the run starts, not a release, so a package may hold changes its version has not released; each package's own `BENCH.md` keeps the figures of its last release.

Each parser is measured on a message of the same kind written in its own format, so a figure is the cost of a format and of its implementation together, the dependency included, never of the adapter in this repository alone. Times compare only within this file: every parser ran on the same machine, its processes taking turns with the others'.

Node v24.24.0, linux x64; times are medians of 11 processes per parser, each the median of its rounds, and heap held is the median of as many processes again, each giving one reading per row. A spread leaves out a quarter of a row's samples, rounded down, at each end. Sizes include the parser's dependencies. Heap held is the JavaScript heap: what ICU allocates for an `Intl` object is outside it.
CPU: AMD EPYC 7763 64-Core Processor, 4 logical.

| Parser | Version in the tree | Dependencies | Compiled messages kept |
| --- | --- | --- | ---: |
| `@sveltekit-i18n/parser-curly` | 3.4.0 | @curly-message/parser 4.2.1 | 10,000 |
| `@sveltekit-i18n/parser-fluent` | 3.0.0 | @fluent/bundle 0.19.1 | 10,000 |
| `@sveltekit-i18n/parser-i18next` | 3.0.5 | i18next 26.7.2 | none |
| `@sveltekit-i18n/parser-icu` | 3.1.2 | intl-messageformat 13.0.0 | 10,000 |
| `@sveltekit-i18n/parser-mf2` | 3.1.1 | messageformat 4.1.0 | 10,000 |

## Sizes

Bytes of a browser bundle, the dependencies included: the same on every machine.

| Row | parser-curly | parser-fluent | parser-i18next | parser-icu | parser-mf2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| browser bundle of parser(), minified | 23,801 B | 14,314 B | 51,934 B | 36,450 B | 24,310 B |
| browser bundle of parser(), minified and gzipped | 9,397 B | 5,347 B | 16,790 B | 11,098 B | 8,139 B |
| browser bundle of parser() and extractParamsFactory, minified | 25,884 B | 16,496 B | 53,095 B | 38,172 B | 26,260 B |
| browser bundle of parser() and extractParamsFactory, minified and gzipped | 10,198 B | 6,223 B | 17,302 B | 11,754 B | 8,874 B |
| browser bundle of parser() and extractSelectorsFactory, minified | 25,513 B | 15,734 B | n/a | 37,458 B | 25,781 B |
| browser bundle of parser() and extractSelectorsFactory, minified and gzipped | 10,072 B | 5,911 B | n/a | 11,525 B | 8,643 B |

n/a under `parser-i18next`: i18next selects a plural and a context by key suffix (`key_one`, `key_male`), outside the message, so it has no plural and no select label, and no selection for an `extractSelectorsFactory` to report.

## Times

Microseconds and milliseconds, of one machine at one time: compare them only with figures measured beside them. A cell is the median and, in brackets, the spread; one without brackets has none to show, as the samples its spread keeps all read that figure. The lowest median of a row is in bold italics, beside any that reads the same, and the last row counts each parser's. A message parsed for the first time also evicts one from a parser that keeps compiled messages, and the catalogue takes a parser's own labels in turn, so one with fewer labels reads fewer kinds of message.

| Row | parser-curly | parser-fluent | parser-i18next | parser-icu | parser-mf2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| parser(options) | ***0.235 µs (0.232 to 0.245)*** | 0.263 µs (0.207 to 0.336) | 36.7 µs (35.1 to 37.3) | 0.379 µs (0.349 to 0.501) | 1.66 µs (1.64 to 1.66) |
| parse, plain text, a message parsed for the first time | ***0.173 µs (0.169 to 0.182)*** | 4.05 µs (3.84 to 4.1) | 1.25 µs (1.23 to 1.27) | 7.86 µs (7.74 to 8.01) | 9.98 µs (9.62 to 10.1) |
| parse, plain text, the same message again | 0.172 µs (0.168 to 0.172) | ***0.0771 µs (0.0645 to 0.13)*** | 0.794 µs (0.7 to 0.81) | 0.208 µs (0.2 to 0.256) | 0.186 µs (0.181 to 0.19) |
| extractParams, plain text | ***0.213 µs (0.206 to 0.315)*** | 2.34 µs (2.28 to 2.37) | 0.59 µs (0.585 to 1.07) | 0.942 µs (0.754 to 1.01) | 0.552 µs (0.507 to 0.683) |
| parse, one placeholder, a message parsed for the first time | 3.71 µs (3.55 to 4.58) | 3.94 µs (3.87 to 4.01) | ***1.25 µs (1.24 to 1.3)*** | 10.9 µs (10.9 to 11.1) | 8.56 µs (8.35 to 8.73) |
| parse, one placeholder, the same message again | 0.467 µs (0.455 to 0.499) | ***0.318 µs (0.313 to 0.319)*** | 1.04 µs (1.03 to 1.05) | 0.572 µs (0.566 to 0.585) | 0.858 µs (0.851 to 0.869) |
| extractParams, one placeholder | 1.6 µs (1.42 to 1.63) | 3.28 µs (3.22 to 3.34) | ***0.975 µs (0.958 to 1.3)*** | 2.05 µs (2.03 to 2.06) | 1.49 µs (1.3 to 1.53) |
| parse, plural, a message parsed for the first time | ***4.19 µs (4.16 to 4.23)*** | 10 µs (9.96 to 10.1) | n/a | 16.2 µs (16.1 to 16.4) | 90.1 µs (89.4 to 90.3) |
| parse, plural, the same message again | ***1.33 µs (1.32 to 1.34)*** | 2.95 µs (2.61 to 3) | n/a | 2.38 µs (2.36 to 2.39) | 61.4 µs (60.8 to 62.3) |
| extractParams, plural | ***2.81 µs (2.78 to 2.84)*** | 7.62 µs (7.53 to 7.7) | n/a | 5.92 µs (5.86 to 5.98) | 9.04 µs (8.4 to 9.45) |
| parse, select, a message parsed for the first time | ***3.07 µs (3.05 to 3.11)*** | 7.22 µs (7.13 to 7.27) | n/a | 12.6 µs (12.3 to 12.7) | 14.9 µs (14.5 to 15.6) |
| parse, select, the same message again | 0.483 µs (0.48 to 0.493) | ***0.311 µs (0.298 to 0.531)*** | n/a | 0.41 µs (0.407 to 0.423) | 1.13 µs (1.13 to 1.15) |
| extractParams, select | ***2.6 µs (2.58 to 2.61)*** | 7 µs (6.97 to 7.11) | n/a | 6.14 µs (6.1 to 6.17) | 6.23 µs (6.11 to 6.46) |
| parse, number, a message parsed for the first time | ***3.03 µs (2.99 to 3.12)*** | 6.29 µs (6.18 to 6.35) | 4.05 µs (3.99 to 4.08) | 10.3 µs (10.2 to 10.4) | 55.9 µs (55.3 to 56.1) |
| parse, number, the same message again | 1.54 µs (1.53 to 1.55) | 1.67 µs (1.66 to 1.68) | 3.69 µs (3.65 to 3.77) | ***1.28 µs (1.27 to 1.29)*** | 38.3 µs (38 to 38.4) |
| extractParams, number | 1.4 µs (1.31 to 1.46) | 3.5 µs (3.39 to 3.63) | ***1.37 µs (1.31 to 1.41)*** | 2.53 µs (2.52 to 2.55) | 1.69 µs (1.63 to 1.7) |
| parse, date, a message parsed for the first time | ***3.13 µs (3.07 to 3.21)*** | 9.5 µs (9.09 to 9.93) | 4.31 µs (4.29 to 4.36) | 10.9 µs (10.6 to 11) | 110 µs (109 to 111) |
| parse, date, the same message again | 1.81 µs (1.8 to 1.83) | 2.73 µs (2.61 to 3.11) | 4.12 µs (4.11 to 4.17) | ***1.59 µs (1.58 to 1.59)*** | 89.9 µs (89.2 to 90.4) |
| extractParams, date | ***1.21 µs (1.2 to 1.22)*** | 4.03 µs (3.95 to 4.25) | 1.24 µs (1.23 to 1.25) | 2.44 µs (2.42 to 2.46) | 1.59 µs (1.58 to 2.12) |
| extractParams over a catalogue of 10,000 messages | 14.8 ms (14.7 to 14.9) | 53 ms (51.9 to 54.1) | ***10.3 ms (10.2 to 10.4)*** | 32.8 ms (32.8 to 33.1) | 28.9 ms (28.4 to 31.9) |
| extractSelectors, plain text | ***0.308 µs (0.176 to 0.323)*** | 2.17 µs (2.14 to 2.2) | n/a | 0.551 µs (0.541 to 0.557) | 0.344 µs (0.318 to 0.358) |
| extractSelectors, one placeholder | ***0.627 µs (0.618 to 0.638)*** | 2.77 µs (2.74 to 2.82) | n/a | 1.9 µs (1.87 to 1.91) | 0.879 µs (0.866 to 0.903) |
| extractSelectors, plural | ***2.78 µs (2.74 to 2.9)*** | 5.95 µs (5.89 to 6.01) | n/a | 6.46 µs (6.42 to 6.5) | 4.83 µs (4.71 to 4.92) |
| extractSelectors, select | ***2.27 µs (2.23 to 2.32)*** | 5.74 µs (5.69 to 5.79) | n/a | 6.63 µs (6.59 to 6.66) | 4.46 µs (4.39 to 4.63) |
| extractSelectors, number | ***0.84 µs (0.818 to 0.848)*** | 3.16 µs (3.14 to 3.18) | n/a | 2.25 µs (2.22 to 2.25) | 1.24 µs (1.22 to 1.25) |
| extractSelectors, date | ***0.762 µs (0.748 to 0.77)*** | 3.74 µs (3.72 to 3.77) | n/a | 2.2 µs (2.19 to 2.23) | 1.21 µs (1.2 to 1.23) |
| extractSelectors over a catalogue of 10,000 messages | ***12.2 ms (12.1 to 12.3)*** | 41.3 ms (40.9 to 41.5) | n/a | 34.5 ms (34.4 to 34.7) | 22.2 ms (22.1 to 22.4) |
| fastest, of the rows measured | 18 of 27 | 3 of 27 | 4 of 14 | 2 of 27 | 0 of 27 |

n/a under `parser-i18next`: i18next selects a plural and a context by key suffix (`key_one`, `key_male`), outside the message, so it has no plural and no select label, and no selection for an `extractSelectorsFactory` to report.

## Heap

Bytes of the JavaScript heap a parser holds, the same on every run of one Node version, to a fraction of a byte. A cell is the median and, in brackets, the spread; one without brackets has none to show, as the samples its spread keeps all read that figure. The limit of a row is the count of compiled messages a parser keeps, in the table above, and 10,000 for one that keeps none.

| Row | parser-curly | parser-fluent | parser-i18next | parser-icu | parser-mf2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| JS heap held per parser built and dropped, from 200 to 600 parsers | 0 B/parser | 0 B/parser (0 to 0.1) | 0.2 B/parser | 0 B/parser | 0 B/parser |
| JS heap held per message parsed, short of the limit | 958 B/message (957.9 to 958) | 910 B/message | 0 B/message | 2,832.6 B/message | 1,827.3 B/message |
| JS heap held per message parsed, far past the limit | 0 B/message | 0 B/message | 0 B/message | 0 B/message | 0 B/message |
| JS heap held per parse of a message parsed before | 0 B/parse | 0 B/parse | 0 B/parse | 0 B/parse | 0 B/parse |
