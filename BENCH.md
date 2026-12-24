# Benchmark

What `node bench/run.mjs --all` measured on the parsers of this repository, beside each other in one run on one machine; `bench-all.yml` writes it again after every release of one. It measures the tree as the run starts, not a release, so a package may hold changes its version has not released; each package's own `BENCH.md` keeps the figures of its last release.

Each parser is measured on a message of the same kind written in its own format, so a figure is the cost of a format and of its implementation together, the dependency included, never of the adapter in this repository alone. Times compare only within this file: every parser ran on the same machine, its processes taking turns with the others'.

Node v24.24.0, linux x64; times are medians of 11 processes per parser, each the median of its rounds, and heap held is the median of as many processes again, each giving one reading per row. A spread leaves out a quarter of a row's samples, rounded down, at each end. Sizes include the parser's dependencies. Heap held is the JavaScript heap: what ICU allocates for an `Intl` object is outside it.
CPU: Intel(R) Xeon(R) 6973P-C, 4 logical.

| Parser | Version in the tree | Dependencies | Compiled messages kept |
| --- | --- | --- | ---: |
| `@sveltekit-i18n/parser-curly` | 3.4.0 | @curly-message/parser 4.2.1 | 10,000 |
| `@sveltekit-i18n/parser-fluent` | 3.0.0 | @fluent/bundle 0.19.1 | 10,000 |
| `@sveltekit-i18n/parser-i18next` | 3.0.5 | i18next 26.7.2 | none |
| `@sveltekit-i18n/parser-icu` | 3.2.0 | intl-messageformat 13.0.0 | 10,000 |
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
| parser(options) | ***0.22 µs (0.208 to 0.226)*** | 0.341 µs (0.331 to 0.35) | 23.3 µs (22.6 to 25.9) | 0.476 µs (0.459 to 0.538) | 1.03 µs (1.02 to 1.05) |
| parse, plain text, a message parsed for the first time | ***0.118 µs (0.112 to 0.134)*** | 2.62 µs (2.54 to 2.69) | 0.819 µs (0.799 to 0.887) | 4.93 µs (4.8 to 5.26) | 6.3 µs (6.23 to 6.37) |
| parse, plain text, the same message again | 0.116 µs (0.11 to 0.118) | ***0.0539 µs (0.0521 to 0.0754)*** | 0.396 µs (0.376 to 0.418) | 0.132 µs (0.124 to 0.162) | 0.143 µs (0.131 to 0.154) |
| extractParams, plain text | ***0.161 µs (0.155 to 0.219)*** | 1.34 µs (1.3 to 1.36) | 0.644 µs (0.436 to 0.654) | 0.657 µs (0.453 to 0.71) | 0.765 µs (0.743 to 0.814) |
| parse, one placeholder, a message parsed for the first time | 2.41 µs (2.27 to 2.84) | 2.73 µs (2.64 to 2.78) | ***0.898 µs (0.833 to 1.03)*** | 6.59 µs (5.83 to 6.63) | 5.66 µs (5.62 to 6.25) |
| parse, one placeholder, the same message again | 0.332 µs (0.284 to 0.368) | ***0.178 µs (0.176 to 0.179)*** | 0.585 µs (0.577 to 0.622) | 0.383 µs (0.369 to 0.408) | 0.595 µs (0.539 to 0.613) |
| extractParams, one placeholder | 0.968 µs (0.915 to 1.01) | 1.95 µs (1.92 to 2.06) | ***0.8 µs (0.762 to 0.842)*** | 1.44 µs (1.4 to 1.57) | 1.09 µs (1.06 to 1.16) |
| parse, plural, a message parsed for the first time | ***3.08 µs (3.06 to 3.12)*** | 6.42 µs (6.35 to 6.52) | n/a | 9.45 µs (9.38 to 9.59) | 37.5 µs (36.8 to 41.7) |
| parse, plural, the same message again | ***0.736 µs (0.709 to 0.811)*** | 1.52 µs (1.4 to 1.56) | n/a | 1.55 µs (1.48 to 1.58) | 26.9 µs (26.7 to 27.2) |
| extractParams, plural | ***2.41 µs (2.38 to 2.43)*** | 5.11 µs (5.05 to 5.22) | n/a | 4.16 µs (4.06 to 4.22) | 6.01 µs (5.63 to 6.58) |
| parse, select, a message parsed for the first time | ***2.42 µs (2.38 to 2.45)*** | 5.02 µs (4.93 to 5.13) | n/a | 7.99 µs (7.92 to 8.07) | 9.42 µs (9.19 to 10.2) |
| parse, select, the same message again | 0.28 µs (0.279 to 0.287) | 0.26 µs (0.173 to 0.265) | n/a | ***0.235 µs (0.228 to 0.263)*** | 0.656 µs (0.644 to 0.722) |
| extractParams, select | ***2.21 µs (2.16 to 2.23)*** | 4.66 µs (4.61 to 4.87) | n/a | 4.35 µs (4.22 to 4.83) | 4.47 µs (4.31 to 4.67) |
| parse, number, a message parsed for the first time | ***2.12 µs (2.11 to 2.18)*** | 4.13 µs (4.1 to 4.34) | 2.76 µs (2.69 to 2.95) | 6.52 µs (6.49 to 6.81) | 23.5 µs (23.4 to 24.6) |
| parse, number, the same message again | 0.866 µs (0.855 to 0.874) | 1.02 µs (0.912 to 1.11) | 2.47 µs (2.45 to 2.5) | ***0.765 µs (0.726 to 0.785)*** | 17.3 µs (17.1 to 17.4) |
| extractParams, number | 1.06 µs (1.04 to 1.09) | 2.44 µs (2.34 to 2.64) | ***1.02 µs (0.993 to 1.05)*** | 1.7 µs (1.67 to 1.89) | 1.38 µs (1.27 to 1.39) |
| parse, date, a message parsed for the first time | ***2.23 µs (2.18 to 2.25)*** | 5.9 µs (5.72 to 5.93) | 2.96 µs (2.92 to 3.11) | 6.68 µs (6.56 to 7.33) | 48.1 µs (46.1 to 49) |
| parse, date, the same message again | 1.07 µs (1.06 to 1.09) | 1.8 µs (1.71 to 2.21) | 2.78 µs (2.76 to 2.9) | ***0.885 µs (0.873 to 1)*** | 39.3 µs (38.7 to 39.9) |
| extractParams, date | ***0.946 µs (0.94 to 0.99)*** | 2.83 µs (2.73 to 2.92) | 0.968 µs (0.949 to 0.983) | 1.63 µs (1.61 to 1.8) | 1.28 µs (1.24 to 1.38) |
| extractParams over a catalogue of 10,000 messages | 12 ms (11.9 to 12.3) | 34.1 ms (30.7 to 34.6) | ***6.99 ms (6.85 to 7.06)*** | 22.8 ms (22.6 to 23.9) | 21 ms (20.9 to 21.7) |
| extractSelectors, plain text | ***0.206 µs (0.154 to 0.21)*** | 1.41 µs (1.36 to 1.43) | n/a | 0.445 µs (0.397 to 0.513) | 0.505 µs (0.499 to 0.527) |
| extractSelectors, one placeholder | ***0.512 µs (0.474 to 0.678)*** | 1.8 µs (1.76 to 1.83) | n/a | 1.38 µs (1.35 to 1.47) | 0.748 µs (0.736 to 0.782) |
| extractSelectors, plural | ***2.32 µs (2.32 to 2.34)*** | 4 µs (3.94 to 4.08) | n/a | 4.38 µs (4.36 to 4.54) | 3.28 µs (3.15 to 3.33) |
| extractSelectors, select | ***2.04 µs (2 to 2.07)*** | 3.87 µs (3.85 to 4.12) | n/a | 4.71 µs (4.6 to 5.06) | 3.03 µs (2.99 to 3.36) |
| extractSelectors, number | ***0.721 µs (0.691 to 0.732)*** | 2.21 µs (2.16 to 2.39) | n/a | 1.59 µs (1.54 to 1.74) | 0.964 µs (0.925 to 1) |
| extractSelectors, date | ***0.654 µs (0.63 to 0.674)*** | 2.61 µs (2.53 to 2.79) | n/a | 1.51 µs (1.49 to 1.64) | 0.949 µs (0.911 to 1.02) |
| extractSelectors over a catalogue of 10,000 messages | ***10.3 ms (10.1 to 10.5)*** | 26.9 ms (26.5 to 27) | n/a | 23.3 ms (23.2 to 23.4) | 15.5 ms (15.3 to 15.9) |
| fastest, of the rows measured | 18 of 27 | 2 of 27 | 4 of 14 | 3 of 27 | 0 of 27 |

n/a under `parser-i18next`: i18next selects a plural and a context by key suffix (`key_one`, `key_male`), outside the message, so it has no plural and no select label, and no selection for an `extractSelectorsFactory` to report.

## Heap

Bytes of the JavaScript heap a parser holds, the same on every run of one Node version, to a fraction of a byte. A cell is the median and, in brackets, the spread; one without brackets has none to show, as the samples its spread keeps all read that figure. The limit of a row is the count of compiled messages a parser keeps, in the table above, and 10,000 for one that keeps none.

| Row | parser-curly | parser-fluent | parser-i18next | parser-icu | parser-mf2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| JS heap held per parser built and dropped, from 200 to 600 parsers | 0 B/parser | 0 B/parser (0 to 0.1) | 0.2 B/parser | 0 B/parser | 0 B/parser |
| JS heap held per message parsed, short of the limit | 957.9 B/message | 910 B/message | 0 B/message | 2,832.6 B/message | 1,827.3 B/message |
| JS heap held per message parsed, far past the limit | 0 B/message | 0 B/message | 0 B/message | 0 B/message | 0 B/message |
| JS heap held per parse of a message parsed before | 0 B/parse | 0 B/parse | 0 B/parse | 0 B/parse | 0 B/parse |
