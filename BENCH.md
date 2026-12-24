# Benchmark

What `node bench/run.mjs --all` measured on the parsers of this repository, beside each other in one run on one machine; `bench-all.yml` writes it again after every release of one. It measures the tree as the run starts, not a release, so a package may hold changes its version has not released; each package's own `BENCH.md` keeps the figures of its last release.

Each parser is measured on a message of the same kind written in its own format, so a figure is the cost of a format and of its implementation together, the dependency included, never of the adapter in this repository alone. Times compare only within this file: every parser ran on the same machine, its processes taking turns with the others'.

Node v24.24.0, linux x64; times are medians of 11 processes per parser, each the median of its rounds, and heap held is the median of as many processes again, each giving one reading per row. A spread leaves out a quarter of a row's samples, rounded down, at each end. Sizes include the parser's dependencies. Heap held is the JavaScript heap: what ICU allocates for an `Intl` object is outside it.
CPU: AMD EPYC 9V45 96-Core Processor, 4 logical.

| Parser | Version in the tree | Dependencies | Compiled messages kept |
| --- | --- | --- | ---: |
| `@sveltekit-i18n/parser-curly` | 3.4.0 | @curly-message/parser 4.2.1 | 10,000 |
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
| parser(options) | ***0.119 µs (0.114 to 0.124)*** | 0.122 µs (0.117 to 0.128) | 21.1 µs (20.6 to 21.5) | 0.227 µs (0.186 to 0.234) | 1.12 µs (1.11 to 1.16) |
| parse, plain text, a message parsed for the first time | ***0.0871 µs (0.0853 to 0.0887)*** | 2.28 µs (2.21 to 2.37) | 0.82 µs (0.813 to 0.836) | 4.53 µs (4.48 to 4.66) | 5.82 µs (5.68 to 5.89) |
| parse, plain text, the same message again | 0.088 µs (0.0843 to 0.0907) | ***0.0428 µs (0.0374 to 0.0639)*** | 0.25 µs (0.231 to 0.276) | 0.142 µs (0.114 to 0.145) | 0.0925 µs (0.089 to 0.0971) |
| extractParams, plain text | ***0.118 µs (0.105 to 0.177)*** | 1.35 µs (1.31 to 1.38) | 0.48 µs (0.262 to 0.506) | 0.64 µs (0.618 to 0.678) | 0.376 µs (0.34 to 0.432) |
| parse, one placeholder, a message parsed for the first time | 2.71 µs (2.59 to 2.88) | 2.31 µs (2.27 to 2.34) | ***0.742 µs (0.728 to 0.764)*** | 6.33 µs (4.88 to 6.58) | 4.69 µs (4.61 to 4.74) |
| parse, one placeholder, the same message again | 0.225 µs (0.212 to 0.237) | ***0.135 µs (0.13 to 0.143)*** | 0.6 µs (0.578 to 0.614) | 0.365 µs (0.354 to 0.372) | 0.57 µs (0.554 to 0.572) |
| extractParams, one placeholder | 0.823 µs (0.716 to 0.838) | 1.88 µs (1.86 to 1.96) | ***0.601 µs (0.593 to 0.659)*** | 1.2 µs (1.18 to 1.21) | 0.87 µs (0.854 to 0.901) |
| parse, plural, a message parsed for the first time | ***2.61 µs (2.54 to 2.62)*** | 5.43 µs (5.37 to 5.6) | n/a | 7.7 µs (7.6 to 7.83) | 29.7 µs (29 to 29.8) |
| parse, plural, the same message again | ***0.8 µs (0.798 to 0.821)*** | 1.49 µs (1.42 to 1.67) | n/a | 1.33 µs (1.31 to 1.37) | 22 µs (21.9 to 22.3) |
| extractParams, plural | ***1.74 µs (1.73 to 1.75)*** | 4.38 µs (4.36 to 4.41) | n/a | 3.32 µs (3.27 to 3.36) | 5.54 µs (5.38 to 5.7) |
| parse, select, a message parsed for the first time | ***1.86 µs (1.83 to 1.88)*** | 4.21 µs (4.17 to 4.31) | n/a | 6.72 µs (6.44 to 6.79) | 7.53 µs (7.36 to 7.72) |
| parse, select, the same message again | 0.232 µs (0.217 to 0.244) | ***0.132 µs (0.122 to 0.251)*** | n/a | 0.198 µs (0.185 to 0.22) | 0.724 µs (0.708 to 0.743) |
| extractParams, select | ***1.57 µs (1.53 to 1.6)*** | 3.95 µs (3.91 to 4.05) | n/a | 3.5 µs (3.32 to 3.53) | 3.59 µs (3.53 to 3.69) |
| parse, number, a message parsed for the first time | ***1.83 µs (1.8 to 1.84)*** | 3.38 µs (3.31 to 3.44) | 2.21 µs (2.17 to 2.29) | 5.47 µs (5.24 to 5.6) | 19 µs (18.8 to 19.2) |
| parse, number, the same message again | 0.934 µs (0.917 to 0.943) | 0.99 µs (0.968 to 1.01) | 2.01 µs (1.98 to 2.03) | ***0.775 µs (0.754 to 0.784)*** | 14.3 µs (14.1 to 14.6) |
| extractParams, number | 0.915 µs (0.908 to 0.938) | 1.96 µs (1.92 to 2.01) | ***0.834 µs (0.759 to 0.843)*** | 1.5 µs (1.46 to 1.53) | 1.09 µs (1.07 to 1.11) |
| parse, date, a message parsed for the first time | ***1.93 µs (1.89 to 1.96)*** | 4.79 µs (4.69 to 4.87) | 2.41 µs (2.37 to 2.42) | 5.45 µs (5.31 to 5.59) | 40.2 µs (39.4 to 40.9) |
| parse, date, the same message again | 1.07 µs (1.06 to 1.08) | 1.53 µs (1.46 to 1.87) | 2.25 µs (2.24 to 2.28) | ***0.969 µs (0.933 to 0.973)*** | 33.7 µs (33.5 to 34.4) |
| extractParams, date | 0.803 µs (0.797 to 0.815) | 2.29 µs (2.27 to 2.33) | ***0.739 µs (0.711 to 0.753)*** | 1.46 µs (1.44 to 1.47) | 1.2 µs (1.01 to 1.25) |
| extractParams over a catalogue of 10,000 messages | 9.01 ms (8.87 to 9.07) | 29.8 ms (29.1 to 30.6) | ***5.89 ms (5.88 to 6.03)*** | 19.4 ms (18.8 to 21.5) | 16.8 ms (16.4 to 17.9) |
| extractSelectors, plain text | ***0.164 µs (0.156 to 0.165)*** | 1.29 µs (1.28 to 1.32) | n/a | 0.33 µs (0.297 to 0.336) | 0.251 µs (0.244 to 0.264) |
| extractSelectors, one placeholder | ***0.357 µs (0.344 to 0.545)*** | 1.6 µs (1.58 to 1.65) | n/a | 1.1 µs (1.09 to 1.11) | 0.546 µs (0.524 to 0.56) |
| extractSelectors, plural | ***1.69 µs (1.66 to 1.71)*** | 3.36 µs (3.32 to 3.39) | n/a | 3.64 µs (3.57 to 3.69) | 2.68 µs (2.61 to 2.75) |
| extractSelectors, select | ***1.41 µs (1.38 to 1.44)*** | 3.15 µs (3.1 to 3.21) | n/a | 3.66 µs (3.58 to 3.75) | 2.46 µs (2.41 to 2.56) |
| extractSelectors, number | ***0.491 µs (0.48 to 0.496)*** | 1.82 µs (1.76 to 1.85) | n/a | 1.31 µs (1.27 to 1.35) | 0.761 µs (0.753 to 0.779) |
| extractSelectors, date | ***0.459 µs (0.438 to 0.469)*** | 2.14 µs (2.08 to 2.19) | n/a | 1.27 µs (1.24 to 1.3) | 0.749 µs (0.737 to 0.777) |
| extractSelectors over a catalogue of 10,000 messages | ***7.21 ms (7 to 7.22)*** | 23.1 ms (22.9 to 23.9) | n/a | 19.8 ms (19.3 to 19.9) | 12.8 ms (12.4 to 13.4) |
| fastest, of the rows measured | 17 of 27 | 3 of 27 | 5 of 14 | 2 of 27 | 0 of 27 |

n/a under `parser-i18next`: i18next selects a plural and a context by key suffix (`key_one`, `key_male`), outside the message, so it has no plural and no select label, and no selection for an `extractSelectorsFactory` to report.

## Heap

Bytes of the JavaScript heap a parser holds, the same on every run of one Node version, to a fraction of a byte. A cell is the median and, in brackets, the spread; one without brackets has none to show, as the samples its spread keeps all read that figure. The limit of a row is the count of compiled messages a parser keeps, in the table above, and 10,000 for one that keeps none.

| Row | parser-curly | parser-fluent | parser-i18next | parser-icu | parser-mf2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| JS heap held per parser built and dropped, from 200 to 600 parsers | 0 B/parser | 0 B/parser (0 to 0.2) | 0.2 B/parser | 0 B/parser | 0 B/parser |
| JS heap held per message parsed, short of the limit | 957.9 B/message (957.9 to 958) | 910 B/message | 0 B/message | 2,832.6 B/message | 1,827.3 B/message |
| JS heap held per message parsed, far past the limit | 0 B/message | 0 B/message | 0 B/message | 0 B/message | 0 B/message |
| JS heap held per parse of a message parsed before | 0 B/parse | 0 B/parse | 0 B/parse | 0 B/parse | 0 B/parse |
