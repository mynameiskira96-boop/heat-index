const { JSDOM, VirtualConsole } = require('jsdom');

const copy = (value) => value === undefined ? undefined : JSON.parse(JSON.stringify(value));

async function withGame(html, examine) {
  const documents = new Map();
  const errors = [];
  const console = new VirtualConsole();
  console.on('jsdomError', (error) => {
    if (!/Not implemented/.test(error.message)) errors.push(error.message);
  });

  const game = {
    async writer() {
      return [
        '{narration} The kettle clicks off. Everyone sits down to talk.',
        '===',
        '',
        '===',
        'MENU beat',
        '1. [Slice] Talk about the books',
        '2. [Slice] Have some tea'
      ].join('\n');
    }
  };
  const dom = new JSDOM(html, {
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    url: 'https://campaign-review.invalid/',
    storageQuota: 5_000_000,
    virtualConsole: console,
    beforeParse(window) {
      window.scrollTo = () => {};
      window.fetch = async () => { throw Error('Network disabled by campaign review'); };
      window.localStorage.setItem('hi:device', 'scene-lab-audit-device');
      const db = {
        doc(name) {
          return {
            async get() {
              return { exists: documents.has(name), data: () => copy(documents.get(name)) };
            },
            async set(value) { documents.set(name, copy(value)); },
            async delete() { documents.delete(name); },
            async acquire() { return { acquired: true }; }
          };
        }
      };
      const sample = async (prompt, options) => {
        const text = prompt.startsWith('SAFETY READER')
          ? 'Q1 no\nQ2 no\nQ3 no\nQ4 no\nQ5 no\nQ6 no'
          : await game.writer(prompt, options);
        options.onText?.({ text });
        return { text };
      };
      const capabilities = { sample, db, user: { id: async () => 'audit-user' } };
      window.claude = { use: async (name) => capabilities[name] ?? null };
    }
  });

  const w = dom.window;
  try {
    Object.assign(game, { w, E: w.eval('E'), G: w.eval('GAME'), IO: w.eval('IO'), UI: w.eval('UI') });
    await game.IO.init();
    await new Promise((resolve) => setTimeout(resolve, 20));
    const result = await examine(game);
    if (errors.length) throw Error(errors.join('\n'));
    return result;
  } finally {
    w.close();
  }
}

function begin(E, { day, min, seed }) {
  const state = E.fresh(1);
  state.seed = seed;
  state.clock = { day, min };
  state.today.day = day;
  state.arc = E.arcOf(day);
  return state;
}

function meet(state, ids, stats) {
  for (const id of ids) Object.assign(state.rel[id], { met: true, status: 'active', ...stats });
}

function draft(E, state, prose, tags = [], { kind = 'scene', act, repair = false, menu = ['MENU open'] } = {}) {
  const raw = [prose, '===', '@HEAT 0', ...tags, '===', ...menu].join('\n');
  const proposal = E.parseReply(raw);
  if (repair) E.repair(state, proposal);
  const staged = E.stageTurn(state, proposal, kind, act);
  if (staged.result.ok) E.commitTurn(state, staged);
  return staged.result;
}

module.exports = { begin, copy, draft, meet, withGame };
