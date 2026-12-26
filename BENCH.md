# Benchmark

What `node bench/run.mjs --all` measured on the parsers of this repository, beside each other in one run on one machine; `bench-all.yml` writes it again after every release of one. It measures the tree as the run starts, not a release, so a package may hold changes its version has not released; each package's own `BENCH.md` keeps the figures of its last release.

Each parser is measured on a message of the same kind written in its own format, so a figure is the cost of a format and of its implementation together, the dependency included, never of the adapter in this repository alone. Times compare only within this file: every parser ran on the same machine, its processes taking turns with the others'.

Node v24.24.0, linux x64; times are medians of 11 processes per parser, each the median of its rounds, and heap held is the median of as many processes again, each giving one reading per row. A spread leaves out a quarter of a row's samples, rounded down, at each end. Sizes include the parser's dependencies. Heap held is the JavaScript heap: what ICU allocates for an `Intl` object is outside it.
CPU: AMD EPYC 9V74 80-Core Processor, 4 logical.

| Parser | Version in the tree | Dependencies | Compiled messages kept |
| --- | --- | --- | ---: |
| `@sveltekit-i18n/parser-curly` | 3.4.2 | @curly-message/parser 4.2.3 | 10,000 |
| `@sveltekit-i18n/parser-fluent` | 3.1.0 | @fluent/bundle 0.19.1 | 10,000 |
| `@sveltekit-i18n/parser-i18next` | 3.0.5 | i18next 26.7.2 | none |
| `@sveltekit-i18n/parser-icu` | 3.2.0 | intl-messageformat 13.0.0 | 10,000 |
| `@sveltekit-i18n/parser-mf2` | 3.2.0 | messageformat 4.1.0 | 10,000 |

## Sizes

Bytes of a browser bundle, the dependencies included: the same on every machine.

| Row | parser-curly | parser-fluent | parser-i18next | parser-icu | parser-mf2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| browser bundle of parser(), minified | 23,967 B | 14,314 B | 51,934 B | 36,450 B | 24,310 B |
| browser bundle of parser(), minified and gzipped | 9,447 B | 5,347 B | 16,790 B | 11,098 B | 8,139 B |
| browser bundle of parser() and extractParamsFactory, minified | 26,050 B | 16,496 B | 53,095 B | 38,172 B | 26,260 B |
| browser bundle of parser() and extractParamsFactory, minified and gzipped | 10,242 B | 6,223 B | 17,302 B | 11,754 B | 8,874 B |
| browser bundle of parser() and extractSelectorsFactory, minified | 25,679 B | 15,734 B | n/a | 37,458 B | 25,781 B |
| browser bundle of parser() and extractSelectorsFactory, minified and gzipped | 10,118 B | 5,911 B | n/a | 11,525 B | 8,643 B |

n/a under `parser-i18next`: i18next selects a plural and a context by key suffix (`key_one`, `key_male`), outside the message, so it has no plural and no select label, and no selection for an `extractSelectorsFactory` to report.

## Times

Microseconds and milliseconds, of one machine at one time: compare them only with figures measured beside them. A cell is the median and, in brackets, the spread; one without brackets has none to show, as the samples its spread keeps all read that figure. The lowest median of a row is in bold italics, beside any that reads the same, and the last row counts each parser's. A message parsed for the first time also evicts one from a parser that keeps compiled messages, and the catalogue takes a parser's own labels in turn, so one with fewer labels reads fewer kinds of message.

| Row | parser-curly | parser-fluent | parser-i18next | parser-icu | parser-mf2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| parser(options) | 0.197 µs (0.191 to 0.199) | ***0.17 µs (0.165 to 0.261)*** | 28.1 µs (28 to 30.7) | 0.299 µs (0.27 to 0.308) | 1.35 µs (1.33 to 1.45) |
| parse, plain text, a message parsed for the first time | ***0.13 µs (0.129 to 0.132)*** | 3.38 µs (3.33 to 3.54) | 1.05 µs (1.03 to 1.06) | 6.14 µs (6.04 to 6.28) | 7.88 µs (7.76 to 7.95) |
| parse, plain text, the same message again | 0.132 µs (0.13 to 0.135) | ***0.0578 µs (0.0537 to 0.0923)*** | 0.432 µs (0.359 to 0.515) | 0.161 µs (0.153 to 0.177) | 0.132 µs (0.131 to 0.136) |
| extractParams, plain text | ***0.265 µs (0.16 to 0.271)*** | 1.93 µs (1.91 to 1.97) | 0.754 µs (0.745 to 0.772) | 0.88 µs (0.799 to 0.895) | 0.396 µs (0.386 to 0.545) |
| parse, one placeholder, a message parsed for the first time | 3.2 µs (3.18 to 3.24) | 3.29 µs (3.22 to 3.32) | ***0.973 µs (0.966 to 1.23)*** | 8.39 µs (8.29 to 8.56) | 6.49 µs (6.36 to 6.5) |
| parse, one placeholder, the same message again | 0.309 µs (0.301 to 0.322) | ***0.206 µs (0.199 to 0.22)*** | 0.794 µs (0.784 to 0.804) | 0.474 µs (0.471 to 0.477) | 0.725 µs (0.717 to 0.735) |
| extractParams, one placeholder | 1.17 µs (1.16 to 1.2) | 2.65 µs (2.64 to 2.69) | ***0.754 µs (0.725 to 0.771)*** | 1.6 µs (1.58 to 1.6) | 1.12 µs (1.09 to 1.16) |
| parse, plural, a message parsed for the first time | ***3.58 µs (3.54 to 3.63)*** | 7.39 µs (7.26 to 7.48) | n/a | 10.9 µs (10.8 to 11) | 49.5 µs (49 to 50) |
| parse, plural, the same message again | ***1.09 µs (1.09 to 1.1)*** | 2.41 µs (1.93 to 2.45) | n/a | 1.93 µs (1.93 to 1.96) | 34.4 µs (34.3 to 34.5) |
| extractParams, plural | ***2.28 µs (2.24 to 2.31)*** | 5.72 µs (5.62 to 5.8) | n/a | 4.76 µs (4.65 to 4.8) | 6.9 µs (6.58 to 7.4) |
| parse, select, a message parsed for the first time | ***2.71 µs (2.62 to 2.73)*** | 5.83 µs (5.76 to 5.89) | n/a | 9.18 µs (9.08 to 9.25) | 10.2 µs (10.1 to 10.5) |
| parse, select, the same message again | 0.329 µs (0.323 to 0.341) | ***0.192 µs (0.177 to 0.348)*** | n/a | 0.279 µs (0.274 to 0.296) | 0.929 µs (0.926 to 0.936) |
| extractParams, select | ***2.12 µs (2.1 to 2.12)*** | 5.29 µs (5.22 to 5.32) | n/a | 4.81 µs (4.79 to 4.83) | 4.72 µs (4.56 to 4.95) |
| parse, number, a message parsed for the first time | ***2.61 µs (2.55 to 2.69)*** | 4.8 µs (4.72 to 4.84) | 3.08 µs (3.04 to 3.13) | 7.55 µs (7.51 to 7.63) | 30.3 µs (30.1 to 30.5) |
| parse, number, the same message again | 1.28 µs (1.27 to 1.28) | 1.35 µs (1.35 to 1.36) | 2.81 µs (2.8 to 2.82) | ***1.05 µs (1.05 to 1.06)*** | 21.6 µs (21.6 to 21.7) |
| extractParams, number | 1.14 µs (1.02 to 1.15) | 2.81 µs (2.76 to 2.88) | ***1.05 µs (1.03 to 1.13)*** | 2.03 µs (2.03 to 2.05) | 1.45 µs (1.42 to 1.49) |
| parse, date, a message parsed for the first time | ***2.71 µs (2.67 to 2.76)*** | 6.67 µs (6.64 to 6.77) | 3.25 µs (3.24 to 3.26) | 7.71 µs (7.64 to 7.83) | 68.4 µs (67.9 to 70.2) |
| parse, date, the same message again | 1.47 µs (1.46 to 1.5) | 2.34 µs (2 to 2.57) | 3.09 µs (3.08 to 3.12) | ***1.31 µs*** | 53.5 µs (53.2 to 53.9) |
| extractParams, date | ***0.947 µs (0.941 to 0.955)*** | 3.23 µs (3.21 to 3.36) | 0.989 µs (0.985 to 1.01) | 1.97 µs (1.96 to 1.98) | 1.34 µs (1.32 to 1.72) |
| extractParams over a catalogue of 10,000 messages | 11.7 ms (11.7 to 11.8) | 39.4 ms (36.6 to 40.6) | ***8.01 ms (7.91 to 8.19)*** | 26 ms (25.6 to 26.3) | 22.2 ms (21.9 to 23.5) |
| extractSelectors, plain text | ***0.237 µs (0.129 to 0.24)*** | 1.83 µs (1.81 to 1.87) | n/a | 0.406 µs (0.391 to 0.438) | 0.252 µs (0.247 to 0.264) |
| extractSelectors, one placeholder | ***0.423 µs (0.412 to 0.772)*** | 2.3 µs (2.28 to 2.31) | n/a | 1.42 µs (1.41 to 1.45) | 0.661 µs (0.646 to 0.683) |
| extractSelectors, plural | ***2.33 µs (2.29 to 2.41)*** | 4.61 µs (4.59 to 4.68) | n/a | 5.02 µs (4.94 to 5.04) | 3.66 µs (3.61 to 3.74) |
| extractSelectors, select | ***1.75 µs (1.74 to 1.78)*** | 4.48 µs (4.42 to 4.54) | n/a | 5.14 µs (5.1 to 5.17) | 3.4 µs (3.37 to 3.46) |
| extractSelectors, number | ***0.562 µs (0.557 to 0.575)*** | 2.59 µs (2.57 to 2.65) | n/a | 1.72 µs (1.7 to 1.74) | 0.961 µs (0.939 to 0.978) |
| extractSelectors, date | ***0.508 µs (0.502 to 0.52)*** | 3.04 µs (3.01 to 3.07) | n/a | 1.68 µs (1.66 to 1.69) | 0.919 µs (0.908 to 0.937) |
| extractSelectors over a catalogue of 10,000 messages | ***9.33 ms (9.29 to 9.4)*** | 32.3 ms (31.9 to 32.6) | n/a | 26.4 ms (26.1 to 26.7) | 17.1 ms (16.9 to 17.3) |
| fastest, of the rows measured | 17 of 27 | 4 of 27 | 4 of 14 | 2 of 27 | 0 of 27 |

n/a under `parser-i18next`: i18next selects a plural and a context by key suffix (`key_one`, `key_male`), outside the message, so it has no plural and no select label, and no selection for an `extractSelectorsFactory` to report.

## Heap

Bytes of the JavaScript heap a parser holds, the same on every run of one Node version, to a fraction of a byte. A cell is the median and, in brackets, the spread; one without brackets has none to show, as the samples its spread keeps all read that figure. The limit of a row is the count of compiled messages a parser keeps, in the table above, and 10,000 for one that keeps none.

| Row | parser-curly | parser-fluent | parser-i18next | parser-icu | parser-mf2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| JS heap held per parser built and dropped, from 200 to 600 parsers | 0 B/parser | 0 B/parser (0 to 0.1) | 0.2 B/parser | 0 B/parser | 0 B/parser |
| JS heap held per message parsed, short of the limit | 967.3 B/message | 910 B/message | 0 B/message | 2,832.6 B/message | 1,827.3 B/message |
| JS heap held per message parsed, far past the limit | 0 B/message | 0 B/message | 0 B/message | 0 B/message | 0 B/message |
| JS heap held per parse of a message parsed before | 0 B/parse | 0 B/parse | 0 B/parse | 0 B/parse | 0 B/parse |
