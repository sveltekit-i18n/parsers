# Benchmark

What `node bench/run.mjs --all` measured on the parsers of this repository, beside each other in one run on one machine; `bench-all.yml` writes it again after every release of one. It measures the tree as the run starts, not a release, so a package may hold changes its version has not released; each package's own `BENCH.md` keeps the figures of its last release.

Each parser is measured on a message of the same kind written in its own format, so a figure is the cost of a format and of its implementation together, the dependency included, never of the adapter in this repository alone. Times compare only within this file: every parser ran on the same machine, its processes taking turns with the others'.

Node v24.22.3, linux x64; times are medians of 11 processes per parser, each the median of its rounds, and heap held is the median of as many processes again, each giving one reading per row. A spread leaves out a quarter of a row's samples, rounded down, at each end. Sizes include the parser's dependencies. Heap held is the JavaScript heap: what ICU allocates for an `Intl` object is outside it.
CPU: AMD EPYC 9V74 80-Core Processor, 4 logical.

| Parser | Version in the tree | Dependencies | Compiled messages kept |
| --- | --- | --- | ---: |
| `@sveltekit-i18n/parser-curly` | 3.3.1 | @curly-message/parser 4.1.0 | 10,000 |
| `@sveltekit-i18n/parser-fluent` | 3.0.0 | @fluent/bundle 0.19.1 | 10,000 |
| `@sveltekit-i18n/parser-i18next` | 3.0.5 | i18next 26.4.2 | none |
| `@sveltekit-i18n/parser-icu` | 3.1.1 | intl-messageformat 12.1.3 | 10,000 |
| `@sveltekit-i18n/parser-mf2` | 3.1.1 | messageformat 4.0.0 | 10,000 |

## Sizes

Bytes of a browser bundle, the dependencies included: the same on every machine.

| Row | parser-curly | parser-fluent | parser-i18next | parser-icu | parser-mf2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| browser bundle of parser(), minified | 23,485 B | 14,314 B | 45,335 B | 36,000 B | 24,310 B |
| browser bundle of parser(), minified and gzipped | 9,300 B | 5,349 B | 14,661 B | 10,930 B | 8,140 B |
| browser bundle of parser() and extractParamsFactory, minified | 24,694 B | 16,071 B | 46,495 B | 37,464 B | 26,216 B |
| browser bundle of parser() and extractParamsFactory, minified and gzipped | 9,798 B | 6,079 B | 15,171 B | 11,501 B | 8,864 B |

## Times

Microseconds and milliseconds, of one machine at one time: compare them only with figures measured beside them. A cell is the median and, in brackets, the spread; one without brackets has none to show, as the samples its spread keeps all read that figure. The lowest median of a row is in bold italics, beside any that reads the same, and the last row counts each parser's. A message parsed for the first time also evicts one from a parser that keeps compiled messages, and the catalogue takes a parser's own labels in turn, so one with fewer labels reads fewer kinds of message.

| Row | parser-curly | parser-fluent | parser-i18next | parser-icu | parser-mf2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| parser(options) | ***0.191 µs (0.18 to 0.2)*** | 0.217 µs (0.21 to 0.26) | 29.3 µs (28.7 to 29.9) | 0.327 µs (0.264 to 0.36) | 1.61 µs (1.52 to 1.65) |
| parse, plain text, a message parsed for the first time | ***0.13 µs (0.128 to 0.133)*** | 3.39 µs (3.11 to 3.66) | 0.42 µs (0.399 to 0.438) | 5.96 µs (5.88 to 6.01) | 7.52 µs (7.31 to 7.6) |
| parse, plain text, the same message again | 0.133 µs (0.126 to 0.135) | ***0.0636 µs (0.0566 to 0.0938)*** | 0.813 µs (0.809 to 0.825) | 0.137 µs (0.131 to 0.153) | 0.133 µs (0.13 to 0.139) |
| extractParams, plain text | ***0.223 µs (0.22 to 0.362)*** | 1.87 µs (1.82 to 1.91) | 0.959 µs (0.949 to 0.968) | 0.773 µs (0.577 to 0.956) | 0.413 µs (0.398 to 0.449) |
| parse, one placeholder, a message parsed for the first time | 3.33 µs (3.21 to 3.92) | 3.22 µs (3.08 to 3.36) | ***1.19 µs (1.17 to 1.2)*** | 6.99 µs (6.63 to 7.25) | 6.13 µs (6 to 6.31) |
| parse, one placeholder, the same message again | 0.315 µs (0.302 to 0.325) | ***0.204 µs (0.202 to 0.21)*** | 1.05 µs (1.04 to 1.05) | 0.479 µs (0.471 to 0.481) | 0.727 µs (0.709 to 0.743) |
| extractParams, one placeholder | 1.53 µs (1.32 to 1.57) | 2.56 µs (2.47 to 2.59) | ***0.832 µs (0.779 to 0.933)*** | 1.76 µs (1.75 to 1.78) | 1.16 µs (1.14 to 1.23) |
| parse, plural, a message parsed for the first time | ***3.61 µs (3.56 to 3.74)*** | 7.4 µs (7.21 to 7.49) | n/a | 11 µs (10.8 to 11) | 48 µs (47 to 48.6) |
| parse, plural, the same message again | ***1.09 µs (1.08 to 1.1)*** | 1.91 µs (1.86 to 2.39) | n/a | 1.91 µs (1.89 to 1.93) | 33.2 µs (33.1 to 33.3) |
| extractParams, plural | ***2.67 µs (2.63 to 2.71)*** | 6.17 µs (5.94 to 6.7) | n/a | 4.91 µs (4.87 to 4.95) | 7.07 µs (6.92 to 7.62) |
| parse, select, a message parsed for the first time | ***2.68 µs (2.6 to 2.73)*** | 5.62 µs (5.53 to 5.84) | n/a | 9.01 µs (8.98 to 9.25) | 9.79 µs (9.59 to 9.96) |
| parse, select, the same message again | 0.33 µs (0.326 to 0.339) | ***0.197 µs (0.179 to 0.363)*** | n/a | 0.287 µs (0.28 to 0.3) | 0.947 µs (0.94 to 0.96) |
| extractParams, select | ***2.35 µs (2.33 to 2.38)*** | 5.27 µs (5.24 to 5.33) | n/a | 5.25 µs (4.95 to 6.14) | 4.67 µs (4.59 to 4.7) |
| parse, number, a message parsed for the first time | ***2.72 µs (2.62 to 2.82)*** | 4.88 µs (4.75 to 4.91) | 3.18 µs (3.17 to 3.21) | 7.51 µs (7.41 to 7.58) | 28.6 µs (28.3 to 28.9) |
| parse, number, the same message again | 1.33 µs (1.33 to 1.34) | 1.41 µs (1.39 to 1.41) | 3 µs (3 to 3.02) | ***1.06 µs (1.05 to 1.06)*** | 20.9 µs (20.7 to 20.9) |
| extractParams, number | 1.33 µs (1.31 to 1.34) | 2.89 µs (2.88 to 2.97) | ***1.04 µs (1.03 to 1.06)*** | 2 µs (1.99 to 2.01) | 1.5 µs (1.45 to 1.58) |
| parse, date, a message parsed for the first time | ***2.74 µs (2.67 to 2.86)*** | 6.59 µs (6.43 to 6.72) | 3.42 µs (3.4 to 3.43) | 7.74 µs (7.59 to 7.86) | 66.8 µs (65.9 to 67) |
| parse, date, the same message again | 1.45 µs (1.44 to 1.47) | 2.04 µs (1.98 to 2.29) | 3.33 µs (3.31 to 3.34) | ***1.25 µs (1.24 to 1.25)*** | 52.8 µs (52 to 53.2) |
| extractParams, date | 1.26 µs (1.24 to 1.26) | 3.33 µs (3.3 to 3.36) | ***1.02 µs (1.01 to 1.03)*** | 1.93 µs (1.92 to 1.94) | 1.33 µs (1.31 to 1.35) |
| extractParams over a catalogue of 10,000 messages | 14.2 ms (14.1 to 14.4) | 40.8 ms (39.7 to 41.4) | ***8.06 ms (8.02 to 8.16)*** | 25.5 ms (25.3 to 25.6) | 22 ms (21.9 to 22.5) |
| fastest, of the rows measured | 10 of 20 | 3 of 20 | 5 of 14 | 2 of 20 | 0 of 20 |

n/a under `parser-i18next`: i18next selects a plural and a context by key suffix (`key_one`, `key_male`), outside the message, so it has no plural and no select label.

## Heap

Bytes of the JavaScript heap a parser holds, the same on every run of one Node version, to a fraction of a byte. A cell is the median and, in brackets, the spread; one without brackets has none to show, as the samples its spread keeps all read that figure. The limit of a row is the count of compiled messages a parser keeps, in the table above, and 10,000 for one that keeps none.

| Row | parser-curly | parser-fluent | parser-i18next | parser-icu | parser-mf2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| JS heap held per parser built and dropped, from 200 to 600 parsers | 0 B/parser | 0.1 B/parser (0 to 0.5) | 0.2 B/parser | 0 B/parser | 0 B/parser |
| JS heap held per message parsed, short of the limit | 946 B/message (945.9 to 946) | 910 B/message | 0 B/message | 2,832.6 B/message | 1,827.3 B/message |
| JS heap held per message parsed, far past the limit | 0 B/message | 0 B/message | 0 B/message | 0 B/message | 0 B/message |
| JS heap held per parse of a message parsed before | 0 B/parse | 0 B/parse | 0 B/parse | 0 B/parse | 0 B/parse |
