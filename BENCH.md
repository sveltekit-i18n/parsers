# Benchmark

What `node bench/run.mjs --all` measured on the parsers of this repository, beside each other in one run on one machine; `bench-all.yml` writes it again after every release of one. It measures the tree as the run starts, not a release, so a package may hold changes its version has not released; each package's own `BENCH.md` keeps the figures of its last release.

Each parser is measured on a message of the same kind written in its own format, so a figure is the cost of a format and of its implementation together, the dependency included, never of the adapter in this repository alone. Times compare only within this file: every parser ran on the same machine, its processes taking turns with the others'.

Node v24.24.0, linux x64; times are medians of 11 processes per parser, each the median of its rounds, and heap held is the median of as many processes again, each giving one reading per row. A spread leaves out a quarter of a row's samples, rounded down, at each end. Sizes include the parser's dependencies. Heap held is the JavaScript heap: what ICU allocates for an `Intl` object is outside it.
CPU: AMD EPYC 9V74 80-Core Processor, 4 logical.

| Parser | Version in the tree | Dependencies | Compiled messages kept |
| --- | --- | --- | ---: |
| `@sveltekit-i18n/parser-curly` | 3.3.3 | @curly-message/parser 4.1.0 | 10,000 |
| `@sveltekit-i18n/parser-fluent` | 3.0.0 | @fluent/bundle 0.19.1 | 10,000 |
| `@sveltekit-i18n/parser-i18next` | 3.0.5 | i18next 26.7.2 | none |
| `@sveltekit-i18n/parser-icu` | 3.1.2 | intl-messageformat 13.0.0 | 10,000 |
| `@sveltekit-i18n/parser-mf2` | 3.1.1 | messageformat 4.1.0 | 10,000 |

## Sizes

Bytes of a browser bundle, the dependencies included: the same on every machine.

| Row | parser-curly | parser-fluent | parser-i18next | parser-icu | parser-mf2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| browser bundle of parser(), minified | 23,485 B | 14,314 B | 51,934 B | 36,450 B | 24,310 B |
| browser bundle of parser(), minified and gzipped | 9,300 B | 5,349 B | 16,790 B | 11,098 B | 8,140 B |
| browser bundle of parser() and extractParamsFactory, minified | 24,694 B | 16,071 B | 53,095 B | 37,914 B | 26,216 B |
| browser bundle of parser() and extractParamsFactory, minified and gzipped | 9,798 B | 6,079 B | 17,302 B | 11,664 B | 8,864 B |

## Times

Microseconds and milliseconds, of one machine at one time: compare them only with figures measured beside them. A cell is the median and, in brackets, the spread; one without brackets has none to show, as the samples its spread keeps all read that figure. The lowest median of a row is in bold italics, beside any that reads the same, and the last row counts each parser's. A message parsed for the first time also evicts one from a parser that keeps compiled messages, and the catalogue takes a parser's own labels in turn, so one with fewer labels reads fewer kinds of message.

| Row | parser-curly | parser-fluent | parser-i18next | parser-icu | parser-mf2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| parser(options) | ***0.18 µs (0.177 to 0.189)*** | 0.239 µs (0.195 to 0.268) | 27.7 µs (27.4 to 28.7) | 0.32 µs (0.275 to 0.338) | 1.33 µs (1.3 to 1.37) |
| parse, plain text, a message parsed for the first time | ***0.129 µs (0.129 to 0.13)*** | 3.38 µs (3.17 to 3.58) | 1.03 µs (1.02 to 1.1) | 5.89 µs (5.86 to 5.97) | 7.62 µs (7.48 to 7.75) |
| parse, plain text, the same message again | 0.131 µs (0.129 to 0.133) | ***0.0622 µs (0.0543 to 0.094)*** | 0.388 µs (0.327 to 0.513) | 0.144 µs (0.135 to 0.15) | 0.132 µs (0.129 to 0.136) |
| extractParams, plain text | ***0.219 µs (0.218 to 0.354)*** | 1.88 µs (1.86 to 1.93) | 0.768 µs (0.742 to 0.774) | 0.735 µs (0.687 to 0.769) | 0.433 µs (0.387 to 0.681) |
| parse, one placeholder, a message parsed for the first time | 3.3 µs (3.16 to 3.86) | 3.15 µs (3.08 to 3.25) | ***1 µs (0.969 to 1.05)*** | 7.07 µs (6.86 to 8.29) | 6.3 µs (6.21 to 6.41) |
| parse, one placeholder, the same message again | 0.31 µs (0.303 to 0.321) | ***0.204 µs (0.198 to 0.205)*** | 0.797 µs (0.782 to 0.805) | 0.472 µs (0.466 to 0.492) | 0.736 µs (0.718 to 0.739) |
| extractParams, one placeholder | 1.52 µs (1.12 to 1.58) | 2.58 µs (2.51 to 2.6) | ***0.76 µs (0.737 to 0.785)*** | 1.76 µs (1.74 to 1.79) | 1.13 µs (1.11 to 1.14) |
| parse, plural, a message parsed for the first time | ***3.58 µs (3.56 to 3.63)*** | 7.25 µs (7.23 to 7.34) | n/a | 10.8 µs (10.7 to 10.9) | 49.3 µs (48.7 to 49.6) |
| parse, plural, the same message again | ***1.09 µs (1.08 to 1.1)*** | 2.15 µs (1.88 to 2.42) | n/a | 1.88 µs (1.86 to 1.89) | 34.3 µs (34 to 34.5) |
| extractParams, plural | ***2.64 µs (2.63 to 2.67)*** | 6.29 µs (5.9 to 7.34) | n/a | 4.89 µs (4.82 to 5.07) | 6.75 µs (6.57 to 6.98) |
| parse, select, a message parsed for the first time | ***2.64 µs (2.62 to 2.67)*** | 5.6 µs (5.57 to 5.7) | n/a | 9.09 µs (8.98 to 9.3) | 9.94 µs (9.88 to 10.1) |
| parse, select, the same message again | 0.335 µs (0.323 to 0.346) | ***0.194 µs (0.181 to 0.357)*** | n/a | 0.267 µs (0.262 to 0.279) | 0.936 µs (0.927 to 0.945) |
| extractParams, select | ***2.35 µs (2.35 to 2.37)*** | 5.26 µs (5.19 to 5.31) | n/a | 5.12 µs (4.89 to 6.46) | 4.78 µs (4.65 to 4.84) |
| parse, number, a message parsed for the first time | ***2.63 µs (2.58 to 2.66)*** | 4.69 µs (4.63 to 4.74) | 3.09 µs (3.04 to 3.14) | 7.55 µs (7.44 to 7.63) | 30.2 µs (30 to 30.7) |
| parse, number, the same message again | 1.29 µs (1.28 to 1.3) | 1.35 µs (1.35 to 1.36) | 2.82 µs (2.8 to 2.84) | ***1.02 µs (1.01 to 1.04)*** | 21.6 µs (21.5 to 21.8) |
| extractParams, number | 1.31 µs (1.3 to 1.34) | 2.96 µs (2.92 to 3.02) | ***1.03 µs (1.02 to 1.05)*** | 1.97 µs (1.96 to 1.99) | 1.45 µs (1.44 to 1.5) |
| parse, date, a message parsed for the first time | ***2.73 µs (2.68 to 2.78)*** | 6.64 µs (6.39 to 6.78) | 3.27 µs (3.24 to 3.28) | 7.65 µs (7.55 to 7.72) | 68.3 µs (68 to 69.2) |
| parse, date, the same message again | 1.48 µs (1.47 to 1.48) | 2.08 µs (2.04 to 2.38) | 3.12 µs (3.1 to 3.19) | ***1.27 µs (1.26 to 1.28)*** | 54.4 µs (54.2 to 54.5) |
| extractParams, date | 1.24 µs (1.23 to 1.25) | 3.38 µs (3.36 to 3.39) | ***0.986 µs (0.979 to 0.992)*** | 1.92 µs (1.91 to 1.92) | 1.32 µs (1.3 to 1.39) |
| extractParams over a catalogue of 10,000 messages | 14.2 ms (14.1 to 14.3) | 40.9 ms (40.2 to 41.3) | ***7.86 ms (7.8 to 7.89)*** | 26.2 ms (25.5 to 28.3) | 22 ms (21.9 to 22.5) |
| fastest, of the rows measured | 10 of 20 | 3 of 20 | 5 of 14 | 2 of 20 | 0 of 20 |

n/a under `parser-i18next`: i18next selects a plural and a context by key suffix (`key_one`, `key_male`), outside the message, so it has no plural and no select label.

## Heap

Bytes of the JavaScript heap a parser holds, the same on every run of one Node version, to a fraction of a byte. A cell is the median and, in brackets, the spread; one without brackets has none to show, as the samples its spread keeps all read that figure. The limit of a row is the count of compiled messages a parser keeps, in the table above, and 10,000 for one that keeps none.

| Row | parser-curly | parser-fluent | parser-i18next | parser-icu | parser-mf2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| JS heap held per parser built and dropped, from 200 to 600 parsers | 0 B/parser | 0.4 B/parser (0 to 0.5) | 0.2 B/parser | 0 B/parser | 0 B/parser |
| JS heap held per message parsed, short of the limit | 945.9 B/message (945.9 to 946) | 910 B/message (909.9 to 910) | 0 B/message | 2,832.6 B/message | 1,827.3 B/message |
| JS heap held per message parsed, far past the limit | 0 B/message | 0 B/message | 0 B/message | 0 B/message | 0 B/message |
| JS heap held per parse of a message parsed before | 0 B/parse | 0 B/parse | 0 B/parse | 0 B/parse | 0 B/parse |
