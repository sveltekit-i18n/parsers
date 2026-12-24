# Benchmark

What `node bench/run.mjs --all` measured on the parsers of this repository, beside each other in one run on one machine; `bench-all.yml` writes it again after every release of one. It measures the tree as the run starts, not a release, so a package may hold changes its version has not released; each package's own `BENCH.md` keeps the figures of its last release.

Each parser is measured on a message of the same kind written in its own format, so a figure is the cost of a format and of its implementation together, the dependency included, never of the adapter in this repository alone. Times compare only within this file: every parser ran on the same machine, its processes taking turns with the others'.

Node v24.24.0, linux x64; times are medians of 11 processes per parser, each the median of its rounds, and heap held is the median of as many processes again, each giving one reading per row. A spread leaves out a quarter of a row's samples, rounded down, at each end. Sizes include the parser's dependencies. Heap held is the JavaScript heap: what ICU allocates for an `Intl` object is outside it.
CPU: AMD EPYC 9V45 96-Core Processor, 4 logical.

| Parser | Version in the tree | Dependencies | Compiled messages kept |
| --- | --- | --- | ---: |
| `@sveltekit-i18n/parser-curly` | 3.4.0 | @curly-message/parser 4.2.1 | 10,000 |
| `@sveltekit-i18n/parser-fluent` | 3.0.0 | @fluent/bundle 0.19.1 | 10,000 |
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
| parser(options) | ***0.124 µs (0.121 to 0.13)*** | 0.16 µs (0.126 to 0.212) | 21 µs (20.7 to 21.5) | 0.251 µs (0.229 to 0.283) | 1.13 µs (1.1 to 1.14) |
| parse, plain text, a message parsed for the first time | ***0.0877 µs (0.0858 to 0.088)*** | 2.58 µs (2.34 to 2.81) | 0.806 µs (0.797 to 0.828) | 4.68 µs (4.57 to 4.8) | 5.94 µs (5.88 to 6.09) |
| parse, plain text, the same message again | 0.0876 µs (0.0837 to 0.0936) | ***0.0437 µs (0.038 to 0.0652)*** | 0.234 µs (0.227 to 0.258) | 0.141 µs (0.116 to 0.149) | 0.0914 µs (0.0899 to 0.0957) |
| extractParams, plain text | ***0.117 µs (0.105 to 0.177)*** | 1.38 µs (1.33 to 1.39) | 0.305 µs (0.265 to 0.525) | 0.603 µs (0.463 to 0.659) | 0.39 µs (0.385 to 0.451) |
| parse, one placeholder, a message parsed for the first time | 2.66 µs (2.57 to 2.74) | 2.5 µs (2.37 to 2.58) | ***0.753 µs (0.743 to 0.767)*** | 6.39 µs (5.26 to 6.53) | 4.94 µs (4.72 to 5) |
| parse, one placeholder, the same message again | 0.248 µs (0.207 to 0.298) | ***0.14 µs (0.134 to 0.145)*** | 0.621 µs (0.613 to 0.636) | 0.365 µs (0.358 to 0.374) | 0.59 µs (0.573 to 0.597) |
| extractParams, one placeholder | 0.853 µs (0.821 to 0.873) | 1.9 µs (1.87 to 1.95) | ***0.651 µs (0.594 to 0.711)*** | 1.22 µs (1.19 to 1.25) | 0.887 µs (0.854 to 0.908) |
| parse, plural, a message parsed for the first time | ***2.74 µs (2.67 to 2.81)*** | 5.67 µs (5.48 to 5.85) | n/a | 8.04 µs (7.98 to 8.18) | 30.1 µs (29.5 to 31.1) |
| parse, plural, the same message again | ***0.794 µs (0.787 to 0.804)*** | 1.45 µs (1.42 to 1.46) | n/a | 1.35 µs (1.33 to 1.37) | 22.2 µs (22 to 22.5) |
| extractParams, plural | ***1.79 µs (1.76 to 1.84)*** | 4.44 µs (4.35 to 4.47) | n/a | 3.4 µs (3.37 to 3.46) | 5.5 µs (5.26 to 5.88) |
| parse, select, a message parsed for the first time | ***2.03 µs (1.97 to 2.05)*** | 4.44 µs (4.42 to 4.51) | n/a | 6.81 µs (6.7 to 7.03) | 7.6 µs (7.56 to 7.91) |
| parse, select, the same message again | 0.224 µs (0.219 to 0.247) | ***0.129 µs (0.125 to 0.135)*** | n/a | 0.192 µs (0.187 to 0.199) | 0.731 µs (0.72 to 0.739) |
| extractParams, select | ***1.61 µs (1.6 to 1.63)*** | 4 µs (3.97 to 4.04) | n/a | 3.56 µs (3.47 to 3.65) | 3.84 µs (3.68 to 4.08) |
| parse, number, a message parsed for the first time | ***1.97 µs (1.88 to 2)*** | 3.54 µs (3.45 to 3.69) | 2.27 µs (2.22 to 2.3) | 5.56 µs (5.49 to 5.72) | 19.6 µs (19.2 to 20.6) |
| parse, number, the same message again | 0.916 µs (0.894 to 0.928) | 0.985 µs (0.974 to 1.01) | 2.04 µs (2.02 to 2.05) | ***0.77 µs (0.758 to 0.785)*** | 14.6 µs (14.3 to 14.7) |
| extractParams, number | 0.938 µs (0.899 to 1.11) | 1.95 µs (1.93 to 1.97) | ***0.821 µs (0.784 to 0.854)*** | 1.53 µs (1.51 to 1.56) | 1.08 µs (1.05 to 1.11) |
| parse, date, a message parsed for the first time | ***2.09 µs (2.02 to 2.11)*** | 4.94 µs (4.75 to 4.99) | 2.43 µs (2.38 to 2.46) | 5.62 µs (5.55 to 5.72) | 40.7 µs (40 to 40.9) |
| parse, date, the same message again | 1.07 µs (1.06 to 1.11) | 1.47 µs (1.46 to 1.48) | 2.32 µs (2.29 to 2.35) | ***0.962 µs (0.945 to 0.976)*** | 33.2 µs (32.4 to 33.9) |
| extractParams, date | 0.806 µs (0.791 to 0.819) | 2.29 µs (2.26 to 2.35) | ***0.738 µs (0.726 to 0.75)*** | 1.47 µs (1.45 to 1.49) | 1.25 µs (1.21 to 1.32) |
| extractParams over a catalogue of 10,000 messages | 9.1 ms (8.93 to 9.26) | 30.3 ms (29.7 to 30.9) | ***6.11 ms (5.92 to 6.18)*** | 19.7 ms (19.2 to 20.3) | 19.9 ms (17.9 to 20.1) |
| extractSelectors, plain text | ***0.159 µs (0.091 to 0.164)*** | 1.3 µs (1.29 to 1.31) | n/a | 0.318 µs (0.297 to 0.341) | 0.28 µs (0.277 to 0.293) |
| extractSelectors, one placeholder | ***0.38 µs (0.358 to 0.449)*** | 1.62 µs (1.6 to 1.65) | n/a | 1.11 µs (1.06 to 1.13) | 0.571 µs (0.56 to 0.588) |
| extractSelectors, plural | ***1.71 µs (1.66 to 1.81)*** | 3.39 µs (3.35 to 3.48) | n/a | 3.65 µs (3.64 to 3.72) | 2.78 µs (2.67 to 2.81) |
| extractSelectors, select | ***1.39 µs (1.37 to 1.45)*** | 3.19 µs (3.17 to 3.25) | n/a | 3.73 µs (3.68 to 3.8) | 2.58 µs (2.49 to 2.71) |
| extractSelectors, number | ***0.499 µs (0.483 to 0.509)*** | 1.82 µs (1.81 to 1.85) | n/a | 1.35 µs (1.32 to 1.39) | 0.761 µs (0.748 to 0.782) |
| extractSelectors, date | ***0.475 µs (0.452 to 0.485)*** | 2.13 µs (2.09 to 2.16) | n/a | 1.28 µs (1.26 to 1.33) | 0.764 µs (0.734 to 0.789) |
| extractSelectors over a catalogue of 10,000 messages | ***7.19 ms (7.1 to 7.4)*** | 23.3 ms (23.1 to 23.7) | n/a | 19.9 ms (19.7 to 20.4) | 13.1 ms (12.7 to 13.3) |
| fastest, of the rows measured | 17 of 27 | 3 of 27 | 5 of 14 | 2 of 27 | 0 of 27 |

n/a under `parser-i18next`: i18next selects a plural and a context by key suffix (`key_one`, `key_male`), outside the message, so it has no plural and no select label, and no selection for an `extractSelectorsFactory` to report.

## Heap

Bytes of the JavaScript heap a parser holds, the same on every run of one Node version, to a fraction of a byte. A cell is the median and, in brackets, the spread; one without brackets has none to show, as the samples its spread keeps all read that figure. The limit of a row is the count of compiled messages a parser keeps, in the table above, and 10,000 for one that keeps none.

| Row | parser-curly | parser-fluent | parser-i18next | parser-icu | parser-mf2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| JS heap held per parser built and dropped, from 200 to 600 parsers | 0 B/parser | 0 B/parser (0 to 0.4) | 0.2 B/parser | 0 B/parser | 0 B/parser |
| JS heap held per message parsed, short of the limit | 957.9 B/message | 910 B/message (909.9 to 910) | 0 B/message | 2,832.6 B/message | 1,827.3 B/message |
| JS heap held per message parsed, far past the limit | 0 B/message | 0 B/message | 0 B/message | 0 B/message | 0 B/message |
| JS heap held per parse of a message parsed before | 0 B/parse | 0 B/parse | 0 B/parse | 0 B/parse | 0 B/parse |
