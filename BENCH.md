# Benchmark

What `node bench/run.mjs --all` measured on the parsers of this repository, beside each other in one run on one machine; `bench-all.yml` writes it again after every release of one. It measures the tree as the run starts, not a release, so a package may hold changes its version has not released; each package's own `BENCH.md` keeps the figures of its last release.

Each parser is measured on a message of the same kind written in its own format, so a figure is the cost of a format and of its implementation together, the dependency included, never of the adapter in this repository alone. Times compare only within this file: every parser ran on the same machine, its processes taking turns with the others'.

Node v24.22.3, linux x64; times are medians of 11 processes per parser, each the median of its rounds, and heap held is the median of as many processes again, each giving one reading per row. A spread leaves out a quarter of a row's samples, rounded down, at each end. Sizes include the parser's dependencies. Heap held is the JavaScript heap: what ICU allocates for an `Intl` object is outside it.
CPU: AMD EPYC 9V74 80-Core Processor, 4 logical.

| Parser | Version in the tree | Dependencies | Compiled messages kept |
| --- | --- | --- | ---: |
| `@sveltekit-i18n/parser-curly` | 3.3.3 | @curly-message/parser 4.1.0 | 10,000 |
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
| parser(options) | ***0.186 µs (0.182 to 0.197)*** | 0.229 µs (0.216 to 0.241) | 28.9 µs (28.7 to 29.6) | 0.279 µs (0.249 to 0.329) | 1.63 µs (1.37 to 1.67) |
| parse, plain text, a message parsed for the first time | ***0.13 µs (0.129 to 0.134)*** | 3.53 µs (3.45 to 3.66) | 0.44 µs (0.414 to 0.492) | 5.96 µs (5.85 to 6.01) | 7.62 µs (7.43 to 7.71) |
| parse, plain text, the same message again | 0.134 µs (0.13 to 0.137) | ***0.0929 µs (0.0605 to 0.094)*** | 0.835 µs (0.814 to 0.846) | 0.14 µs (0.136 to 0.147) | 0.129 µs (0.128 to 0.135) |
| extractParams, plain text | ***0.222 µs (0.219 to 0.387)*** | 1.89 µs (1.89 to 1.91) | 0.96 µs (0.95 to 0.964) | 0.919 µs (0.879 to 0.939) | 0.438 µs (0.39 to 0.526) |
| parse, one placeholder, a message parsed for the first time | 3.27 µs (3.2 to 3.32) | 3.21 µs (3.17 to 3.28) | ***1.2 µs (1.19 to 1.22)*** | 6.81 µs (6.71 to 7.1) | 6.2 µs (6.12 to 6.31) |
| parse, one placeholder, the same message again | 0.303 µs (0.296 to 0.321) | ***0.201 µs (0.196 to 0.208)*** | 1.06 µs (1.04 to 1.07) | 0.477 µs (0.475 to 0.484) | 0.735 µs (0.725 to 0.741) |
| extractParams, one placeholder | 1.51 µs (0.963 to 1.54) | 2.56 µs (2.47 to 2.61) | ***0.788 µs (0.769 to 0.989)*** | 1.75 µs (1.74 to 1.79) | 1.19 µs (1.13 to 1.21) |
| parse, plural, a message parsed for the first time | ***3.62 µs (3.57 to 3.65)*** | 7.3 µs (7.23 to 7.41) | n/a | 10.9 µs (10.8 to 11) | 47.9 µs (47.5 to 48.3) |
| parse, plural, the same message again | ***1.07 µs (1.07 to 1.09)*** | 2.1 µs (1.9 to 2.41) | n/a | 1.9 µs (1.89 to 1.91) | 33.3 µs (33 to 33.3) |
| extractParams, plural | ***2.64 µs (2.62 to 2.67)*** | 5.98 µs (5.86 to 6.78) | n/a | 4.9 µs (4.86 to 4.95) | 7.14 µs (6.82 to 7.43) |
| parse, select, a message parsed for the first time | ***2.71 µs (2.65 to 2.74)*** | 5.72 µs (5.68 to 5.76) | n/a | 9.03 µs (8.98 to 9.1) | 9.79 µs (9.63 to 10) |
| parse, select, the same message again | 0.33 µs (0.323 to 0.34) | ***0.206 µs (0.189 to 0.364)*** | n/a | 0.274 µs (0.267 to 0.284) | 0.939 µs (0.931 to 0.958) |
| extractParams, select | ***2.33 µs (2.32 to 2.37)*** | 5.19 µs (5.14 to 5.24) | n/a | 5.21 µs (5.05 to 5.49) | 4.67 µs (4.56 to 4.72) |
| parse, number, a message parsed for the first time | ***2.8 µs (2.72 to 2.84)*** | 4.85 µs (4.82 to 4.94) | 3.19 µs (3.17 to 3.23) | 7.56 µs (7.51 to 7.59) | 28.6 µs (28.3 to 28.9) |
| parse, number, the same message again | 1.34 µs (1.32 to 1.34) | 1.4 µs (1.38 to 1.41) | 2.99 µs (2.99 to 3.03) | ***1.05 µs (1.04 to 1.06)*** | 20.9 µs (20.8 to 21) |
| extractParams, number | 1.33 µs (1.31 to 1.44) | 2.89 µs (2.86 to 2.92) | ***1.04 µs (1.02 to 1.04)*** | 1.99 µs (1.98 to 1.99) | 1.52 µs (1.48 to 1.55) |
| parse, date, a message parsed for the first time | ***2.8 µs (2.77 to 2.84)*** | 6.59 µs (6.45 to 6.77) | 3.41 µs (3.4 to 3.43) | 7.72 µs (7.6 to 7.76) | 66.6 µs (66 to 67.3) |
| parse, date, the same message again | 1.46 µs (1.45 to 1.46) | 2.21 µs (1.96 to 2.24) | 3.32 µs (3.29 to 3.34) | ***1.25 µs (1.25 to 1.26)*** | 52.8 µs (52.5 to 53) |
| extractParams, date | 1.24 µs (1.23 to 1.25) | 3.31 µs (3.29 to 3.34) | ***1 µs (0.996 to 1.01)*** | 1.92 µs (1.91 to 1.92) | 1.34 µs (1.33 to 1.38) |
| extractParams over a catalogue of 10,000 messages | 14.2 ms (14 to 14.3) | 39.8 ms (39.2 to 40.3) | ***8.06 ms (7.95 to 8.11)*** | 25.5 ms (25.3 to 25.5) | 22.1 ms (22 to 22.7) |
| fastest, of the rows measured | 10 of 20 | 3 of 20 | 5 of 14 | 2 of 20 | 0 of 20 |

n/a under `parser-i18next`: i18next selects a plural and a context by key suffix (`key_one`, `key_male`), outside the message, so it has no plural and no select label.

## Heap

Bytes of the JavaScript heap a parser holds, the same on every run of one Node version, to a fraction of a byte. A cell is the median and, in brackets, the spread; one without brackets has none to show, as the samples its spread keeps all read that figure. The limit of a row is the count of compiled messages a parser keeps, in the table above, and 10,000 for one that keeps none.

| Row | parser-curly | parser-fluent | parser-i18next | parser-icu | parser-mf2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| JS heap held per parser built and dropped, from 200 to 600 parsers | 0 B/parser | 0.5 B/parser (0.1 to 0.7) | 0.2 B/parser | 0 B/parser | 0 B/parser |
| JS heap held per message parsed, short of the limit | 945.9 B/message (945.9 to 946) | 910 B/message (909.9 to 910) | 0 B/message | 2,832.6 B/message | 1,827.3 B/message |
| JS heap held per message parsed, far past the limit | 0 B/message | 0 B/message | 0 B/message | 0 B/message | 0 B/message |
| JS heap held per parse of a message parsed before | 0 B/parse | 0 B/parse | 0 B/parse | 0 B/parse | 0 B/parse |
