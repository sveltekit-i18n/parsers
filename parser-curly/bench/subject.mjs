// What `npm run bench` measures of this parser: one message per kind, in the
// Curly Message Format. `n` makes each message distinct, and `output` is what
// the parser must render, checked before anything is timed. The parser keeps
// what it read off a message once it has resolved it twice, so a message
// parsed a third time skips the read; plain text is never kept. A plural
// counts what it selects by from its third resolution on, so a message is
// parsed three times before the parser holds all it keeps of it. It keeps
// 22 MiB as it counts them, some 10,000 typical messages: of these labels'
// messages, from some 10,800 (select) to 20,600 (one placeholder), which
// 22,000 of each take past the limit.
export default {
  options: {},
  cached: 10_000,
  parses: 3,
  filled: 22_000,
  labels: {
    'plain text': {
      message: (n) => `Welcome back, visitor ${n}.`,
      params: [],
      output: (n) => `Welcome back, visitor ${n}.`,
      names: [],
      selectors: [],
    },
    'one placeholder': {
      message: (n) => `Hello, {{name}}, visitor ${n}.`,
      params: [{ name: 'Ada' }],
      output: (n) => `Hello, Ada, visitor ${n}.`,
      names: ['name'],
      selectors: [],
    },
    plural: {
      message: (n) => `Cart ${n} holds {{count}} {{count:plural; one:item; other:items;}}.`,
      params: [{ count: 3 }],
      output: (n) => `Cart ${n} holds 3 items.`,
      names: ['count'],
      selectors: [{ param: 'count', kind: 'plural', branches: ['one', 'other'] }],
    },
    select: {
      message: (n) => `{{gender; female:She; male:He; default:They;}} replied to thread ${n}.`,
      params: [{ gender: 'female' }],
      output: (n) => `She replied to thread ${n}.`,
      names: ['gender'],
      selectors: [{ param: 'gender', kind: 'select', branches: ['female', 'male'] }],
    },
    number: {
      message: (n) => `Order ${n} totals {{amount:number;}}.`,
      params: [{ amount: 1234.5 }],
      output: (n) => `Order ${n} totals 1,234.5.`,
      names: ['amount'],
      selectors: [],
    },
    date: {
      message: (n) => `Event ${n} starts {{at:date;}}.`,
      params: [{ at: 0 }],
      output: (n) => `Event ${n} starts 1/1/1970.`,
      names: ['at'],
      selectors: [],
    },
  },
};
