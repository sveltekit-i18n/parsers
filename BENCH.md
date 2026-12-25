# Benchmark

What `node bench/run.mjs --all` measured on the parsers of this repository, beside each other in one run on one machine; `bench-all.yml` writes it again after every release of one. It measures the tree as the run starts, not a release, so a package may hold changes its version has not released; each package's own `BENCH.md` keeps the figures of its last release.

Each parser is measured on a message of the same kind written in its own format, so a figure is the cost of a format and of its implementation together, the dependency included, never of the adapter in this repository alone. Times compare only within this file: every parser ran on the same machine, its processes taking turns with the others'.

Node v24.24.0, linux x64; times are medians of 11 processes per parser, each the median of its rounds, and heap held is the median of as many processes again, each giving one reading per row. A spread leaves out a quarter of a row's samples, rounded down, at each end. Sizes include the parser's dependencies. Heap held is the JavaScript heap: what ICU allocates for an `Intl` object is outside it.
CPU: AMD EPYC 9V74 80-Core Processor, 4 logical.

| Parser | Version in the tree | Dependencies | Compiled messages kept |
| --- | --- | --- | ---: |
| `@sveltekit-i18n/parser-curly` | 3.4.1 | @curly-message/parser 4.2.2 | 10,000 |
| `@sveltekit-i18n/parser-fluent` | 3.1.0 | @fluent/bundle 0.19.1 | 10,000 |
| `@sveltekit-i18n/parser-i18next` | 3.0.5 | i18next 26.7.2 | none |
| `@sveltekit-i18n/parser-icu` | 3.2.0 | intl-messageformat 13.0.0 | 10,000 |
| `@sveltekit-i18n/parser-mf2` | 3.2.0 | messageformat 4.1.0 | 10,000 |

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
| parser(options) | 0.193 µs (0.184 to 0.195) | ***0.167 µs (0.166 to 0.26)*** | 28.5 µs (27.1 to 28.8) | 0.291 µs (0.277 to 0.316) | 1.42 µs (1.38 to 1.44) |
| parse, plain text, a message parsed for the first time | ***0.134 µs (0.133 to 0.136)*** | 3.14 µs (3.03 to 3.5) | 1.05 µs (1.03 to 1.07) | 6.03 µs (5.89 to 6.11) | 7.73 µs (7.69 to 7.92) |
| parse, plain text, the same message again | 0.135 µs (0.131 to 0.138) | ***0.0678 µs (0.0539 to 0.0938)*** | 0.412 µs (0.329 to 0.455) | 0.161 µs (0.142 to 0.169) | 0.132 µs (0.13 to 0.138) |
| extractParams, plain text | ***0.165 µs (0.152 to 0.264)*** | 1.85 µs (1.85 to 1.94) | 0.748 µs (0.407 to 0.763) | 0.886 µs (0.734 to 0.914) | 0.408 µs (0.38 to 0.475) |
| parse, one placeholder, a message parsed for the first time | 3.32 µs (3.22 to 3.97) | 3.15 µs (3.06 to 3.35) | ***0.985 µs (0.971 to 1.02)*** | 8.37 µs (8.24 to 8.42) | 6.31 µs (6.16 to 6.5) |
| parse, one placeholder, the same message again | 0.326 µs (0.32 to 0.336) | ***0.204 µs (0.194 to 0.21)*** | 0.804 µs (0.796 to 0.817) | 0.471 µs (0.469 to 0.483) | 0.727 µs (0.709 to 0.744) |
| extractParams, one placeholder | 1.15 µs (0.704 to 1.16) | 2.63 µs (2.6 to 2.64) | ***0.738 µs (0.729 to 0.758)*** | 1.61 µs (1.59 to 1.62) | 1.16 µs (1.12 to 1.19) |
| parse, plural, a message parsed for the first time | ***3.59 µs (3.53 to 3.64)*** | 7.22 µs (7.08 to 7.36) | n/a | 10.8 µs (10.7 to 10.8) | 49.2 µs (48.8 to 50.1) |
| parse, plural, the same message again | ***1.09 µs (1.09 to 1.1)*** | 2.07 µs (1.89 to 2.31) | n/a | 1.87 µs (1.86 to 1.89) | 34.4 µs (34.1 to 34.6) |
| extractParams, plural | ***2.28 µs (2.27 to 2.31)*** | 5.66 µs (5.61 to 5.74) | n/a | 4.74 µs (4.65 to 4.82) | 6.83 µs (6.59 to 6.96) |
| parse, select, a message parsed for the first time | ***2.66 µs (2.6 to 2.76)*** | 5.74 µs (5.57 to 5.9) | n/a | 9.04 µs (8.89 to 9.13) | 10.1 µs (10 to 10.2) |
| parse, select, the same message again | 0.339 µs (0.332 to 0.345) | ***0.182 µs (0.18 to 0.19)*** | n/a | 0.279 µs (0.277 to 0.29) | 0.929 µs (0.925 to 0.953) |
| extractParams, select | ***2.12 µs (2.1 to 2.14)*** | 5.26 µs (5.22 to 5.37) | n/a | 4.82 µs (4.8 to 4.87) | 4.77 µs (4.73 to 5.21) |
| parse, number, a message parsed for the first time | ***2.64 µs (2.52 to 2.65)*** | 4.67 µs (4.56 to 4.82) | 3.09 µs (3.02 to 3.1) | 7.48 µs (7.36 to 7.53) | 30.2 µs (30 to 30.3) |
| parse, number, the same message again | 1.28 µs (1.27 to 1.29) | 1.33 µs (1.32 to 1.34) | 2.82 µs (2.81 to 2.82) | ***1.02 µs (1.01 to 1.03)*** | 21.5 µs (21.4 to 21.7) |
| extractParams, number | 1.12 µs (1.03 to 1.15) | 2.79 µs (2.76 to 2.82) | ***1.07 µs (1.02 to 1.11)*** | 2.03 µs (2.02 to 2.03) | 1.46 µs (1.42 to 1.51) |
| parse, date, a message parsed for the first time | ***2.74 µs (2.69 to 2.82)*** | 6.55 µs (6.47 to 6.78) | 3.27 µs (3.25 to 3.32) | 7.58 µs (7.48 to 7.71) | 67.7 µs (67.2 to 68.6) |
| parse, date, the same message again | 1.48 µs (1.47 to 1.49) | 2.04 µs (2.01 to 2.36) | 3.14 µs (3.13 to 3.14) | ***1.28 µs (1.27 to 1.28)*** | 53.8 µs (53.6 to 54) |
| extractParams, date | ***0.95 µs (0.938 to 0.962)*** | 3.22 µs (3.2 to 3.24) | 0.988 µs (0.981 to 0.995) | 1.96 µs (1.95 to 1.97) | 1.37 µs (1.34 to 1.66) |
| extractParams over a catalogue of 10,000 messages | 11.8 ms (11.7 to 11.9) | 39.6 ms (39.3 to 40) | ***7.91 ms (7.84 to 7.95)*** | 25.9 ms (25.9 to 26.2) | 22.1 ms (22 to 22.8) |
| extractSelectors, plain text | ***0.232 µs (0.127 to 0.242)*** | 1.81 µs (1.78 to 1.85) | n/a | 0.412 µs (0.398 to 0.442) | 0.246 µs (0.241 to 0.268) |
| extractSelectors, one placeholder | ***0.422 µs (0.415 to 0.75)*** | 2.28 µs (2.26 to 2.3) | n/a | 1.43 µs (1.42 to 1.46) | 0.63 µs (0.621 to 0.677) |
| extractSelectors, plural | ***2.41 µs (2.26 to 2.43)*** | 4.58 µs (4.56 to 4.61) | n/a | 5.04 µs (5.01 to 5.07) | 3.62 µs (3.56 to 3.69) |
| extractSelectors, select | ***1.77 µs (1.74 to 1.83)*** | 4.44 µs (4.43 to 4.47) | n/a | 5.18 µs (5.14 to 5.21) | 3.4 µs (3.36 to 3.47) |
| extractSelectors, number | ***0.574 µs (0.569 to 0.581)*** | 2.59 µs (2.59 to 2.6) | n/a | 1.72 µs (1.7 to 1.75) | 0.947 µs (0.93 to 0.987) |
| extractSelectors, date | ***0.517 µs (0.511 to 0.529)*** | 3.03 µs (3.01 to 3.04) | n/a | 1.68 µs (1.67 to 1.7) | 0.93 µs (0.897 to 0.936) |
| extractSelectors over a catalogue of 10,000 messages | ***9.37 ms (9.27 to 9.53)*** | 32 ms (31.9 to 32.2) | n/a | 26.5 ms (26.4 to 26.6) | 17.1 ms (16.8 to 17.4) |
| fastest, of the rows measured | 17 of 27 | 4 of 27 | 4 of 14 | 2 of 27 | 0 of 27 |

n/a under `parser-i18next`: i18next selects a plural and a context by key suffix (`key_one`, `key_male`), outside the message, so it has no plural and no select label, and no selection for an `extractSelectorsFactory` to report.

## Heap

Bytes of the JavaScript heap a parser holds, the same on every run of one Node version, to a fraction of a byte. A cell is the median and, in brackets, the spread; one without brackets has none to show, as the samples its spread keeps all read that figure. The limit of a row is the count of compiled messages a parser keeps, in the table above, and 10,000 for one that keeps none.

| Row | parser-curly | parser-fluent | parser-i18next | parser-icu | parser-mf2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| JS heap held per parser built and dropped, from 200 to 600 parsers | 0 B/parser | 0 B/parser (0 to 0.2) | 0.2 B/parser | 0 B/parser | 0 B/parser |
| JS heap held per message parsed, short of the limit | 957.9 B/message (957.9 to 958) | 910 B/message | 0 B/message | 2,832.6 B/message | 1,827.3 B/message |
| JS heap held per message parsed, far past the limit | 0 B/message | 0 B/message | 0 B/message | 0 B/message | 0 B/message |
| JS heap held per parse of a message parsed before | 0 B/parse | 0 B/parse | 0 B/parse | 0 B/parse | 0 B/parse |
