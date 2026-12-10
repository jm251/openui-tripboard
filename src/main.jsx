import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  action,
  createLibrary,
  defineComponent,
  Renderer,
  useTriggerAction,
} from '@openuidev/react-lang';
import { z } from 'zod/v4';
import './styles.css';

// ---------------------------------------------------------------------------
// A small, original OpenUI component library.
// The model (or, in this no-key demo, the local generator below) writes
// OpenUI Lang against these components; <Renderer> turns that stream into
// a live, interactive board instead of a wall of chat text.
// ---------------------------------------------------------------------------

const Board = defineComponent({
  name: 'Board',
  description: 'Root board with a title, subtitle and child cards',
  props: z.object({
    title: z.string(),
    subtitle: z.string(),
    children: z.array(z.any()),
  }),
  component: ({ props, renderNode }) => (
    <section className="board">
      <header>
        <h2>{props.title}</h2>
        <p>{props.subtitle}</p>
      </header>
      <div className="board-grid">{renderNode(props.children)}</div>
    </section>
  ),
});

const Stat = defineComponent({
  name: 'Stat',
  description: 'A headline number with a label and a short note',
  props: z.object({ label: z.string(), value: z.string(), note: z.string() }),
  component: ({ props }) => (
    <article className="card stat">
      <span>{props.label}</span>
      <strong>{props.value}</strong>
      <small>{props.note}</small>
    </article>
  ),
});

const Stop = defineComponent({
  name: 'Stop',
  description: 'One timed stop in an itinerary',
  props: z.object({
    time: z.string(),
    place: z.string(),
    detail: z.string(),
    cost: z.string(),
  }),
  component: ({ props }) => (
    <article className="card stop">
      <time>{props.time}</time>
      <div>
        <h3>{props.place}</h3>
        <p>{props.detail}</p>
      </div>
      <b>{props.cost}</b>
    </article>
  ),
});

const Option = defineComponent({
  name: 'Option',
  description: 'A comparable option with a price, detail and tag',
  props: z.object({
    name: z.string(),
    price: z.string(),
    detail: z.string(),
    tag: z.string(),
  }),
  component: ({ props }) => (
    <article className="card option">
      <em>{props.tag}</em>
      <h3>{props.name}</h3>
      <strong>{props.price}</strong>
      <p>{props.detail}</p>
    </article>
  ),
});

const Check = defineComponent({
  name: 'Check',
  description: 'A tickable checklist item',
  props: z.object({ label: z.string(), detail: z.string() }),
  component: ({ props }) => {
    const [done, setDone] = useState(false);
    return (
      <label className={done ? 'card check done' : 'card check'}>
        <input
          type="checkbox"
          checked={done}
          onChange={(event) => setDone(event.target.checked)}
        />
        <span>
          <strong>{props.label}</strong>
          <small>{props.detail}</small>
        </span>
      </label>
    );
  },
});

const ActionButton = defineComponent({
  name: 'ActionButton',
  description: 'A button that sends a follow-up message to the assistant',
  props: z.object({ label: z.string(), act: action().optional() }),
  component: ({ props }) => {
    const triggerAction = useTriggerAction();
    return (
      <button
        className="action-button"
        onClick={() => triggerAction(props.label, undefined, props.act)}
      >
        {props.label}
      </button>
    );
  },
});

const library = createLibrary({
  root: 'Board',
  components: [Board, Stat, Stop, Option, Check, ActionButton],
});

// ---------------------------------------------------------------------------
// OpenUI Lang programs. In production these strings are streamed by an LLM
// prompted with library.prompt(); here a deterministic local generator emits
// the same language so the demo runs anywhere with no API key.
// ---------------------------------------------------------------------------

const PROGRAMS = {
  jaipur: `root = Board("2 days in Jaipur", "A chat answer, burned into a board you can tick, compare and remix.", [s1, s2, s3, a, b, c, d, k1, k2, btn1, btn2, btn3])
s1 = Stat("Budget", "Rs 6,400", "per person, excl. travel to Jaipur")
s2 = Stat("Pace", "6 stops", "no day starts before 8 am")
s3 = Stat("Best light", "7:10 am", "Hawa Mahal facade, then coffee")
a = Stop("Day 1 · 8:00", "Amber Fort", "Go early, walk up, skip the elephant queue.", "Rs 200")
b = Stop("Day 1 · 12:30", "Panna Meena ka Kund", "Stepwell photos, then lunch in the old city.", "Free")
c = Stop("Day 1 · 17:30", "Nahargarh Fort", "Sunset over the pink city; carry water.", "Rs 100")
d = Stop("Day 2 · 9:00", "City Palace + Jantar Mantar", "One combo ticket covers both; start with the instruments.", "Rs 700")
k1 = Check("Book Amber Fort slot", "Morning slots sell out on weekends")
k2 = Check("Carry cash", "Small stalls and autos still prefer it")
btn1 = ActionButton("Make it cheaper", @ToAssistant("Make it cheaper"))
btn2 = ActionButton("More food stops", @ToAssistant("More food stops"))
btn3 = ActionButton("Slower pace", @ToAssistant("Slower pace"))`,
  cheap: `root = Board("Jaipur, cheaper", "Same city, half the spend: free sights first, paid sights once.", [s1, s2, a, b, c, k1, btn1, btn2])
s1 = Stat("Budget", "Rs 2,900", "hostel dorm + street food + autos")
s2 = Stat("Free stops", "4 of 6", "stepwells, bazaars and viewpoints")
a = Stop("Day 1 · 8:00", "Hawa Mahal from the street", "The best view is free, from the cafe opposite.", "Free")
b = Stop("Day 1 · 11:00", "Johari Bazaar", "Window-shop first; buy on the second pass.", "Rs 0-500")
c = Stop("Day 2 · 9:00", "Amber Fort, walk up", "Entry is the one ticket worth paying for.", "Rs 200")
k1 = Check("Eat where queues form", "LMB and Rawat queues move fast")
btn1 = ActionButton("Back to the full plan", @ToAssistant("Full plan"))
btn2 = ActionButton("More food stops", @ToAssistant("More food stops"))`,
  food: `root = Board("Jaipur, food first", "Sights chosen by what is delicious nearby.", [s1, a, b, c, d, k1, btn1, btn2])
s1 = Stat("Must-try", "5 dishes", "pyaaz kachori to kulfi faluda")
a = Stop("8:30", "Rawat Misthan Bhandar", "Pyaaz kachori, still warm.", "Rs 60")
b = Stop("13:00", "Laxmi Misthan Bhandar", "Thali in Johari Bazaar; share one.", "Rs 450")
c = Stop("17:00", "Masala Chowk", "Open-air food court; try the golgappe.", "Rs 200")
d = Stop("21:00", "Pandit Kulfi", "Kulfi faluda to close the day.", "Rs 120")
k1 = Check("Carry antacid", "Future you says thanks")
btn1 = ActionButton("Back to the full plan", @ToAssistant("Full plan"))
btn2 = ActionButton("Make it cheaper", @ToAssistant("Make it cheaper"))`,
  slow: `root = Board("Jaipur, slower", "Two anchors a day, long lunches, no rushing.", [s1, s2, a, b, c, k1, btn1])
s1 = Stat("Pace", "2 stops/day", "with a nap built in")
s2 = Stat("Start", "10:00 am", "breakfast is an event, not fuel")
a = Stop("Day 1 · 10:00", "City Palace", "Courtyards at your own speed.", "Rs 700")
b = Stop("Day 1 · 17:30", "Nahargarh sunset", "One hill, one sunset, no checklist.", "Rs 100")
c = Stop("Day 2 · 11:00", "Anokhi Cafe", "Brunch, then the block-print museum shop.", "Rs 600")
k1 = Check("Leave one slot empty", "Serendipity needs room")
btn1 = ActionButton("Back to the full plan", @ToAssistant("Full plan"))`,
  laptop: `root = Board("Laptop shortlist", "Three honest options instead of a 900-word essay.", [s1, o1, o2, o3, k1, k2, btn1])
s1 = Stat("Budget", "Rs 70,000", "for coding, classes and light editing")
o1 = Option("16GB RAM, 512GB SSD", "Rs 62,000", "The sweet spot; upgrade storage later.", "Best value")
o2 = Option("32GB RAM, 1TB SSD", "Rs 84,000", "Over budget, but no upgrade for 4 years.", "Stretch")
o3 = Option("Refurbished business laptop", "Rs 38,000", "Great keyboard, 1-year warranty; check battery health.", "Budget pick")
k1 = Check("Check service centres", "Near your home, not just your campus")
k2 = Check("Type on it first", "Keyboard feel beats spec sheets")
btn1 = ActionButton("Plan a Jaipur trip instead", @ToAssistant("Full plan"))`,
  meal: `root = Board("Weeknight meals", "Five dinners, one shopping list, zero chat scroll.", [s1, a, b, c, k1, k2, btn1])
s1 = Stat("Cook time", "25 min", "average, washing up included")
a = Stop("Mon", "Dal + jeera rice", "Pressure cooker does the work.", "Rs 120")
b = Stop("Wed", "Veg khichdi + papad", "One pot, ghee on top.", "Rs 90")
c = Stop("Fri", "Egg curry + roti", "Weekend energy, weekday effort.", "Rs 160")
k1 = Check("Buy onions + tomatoes", "Base for all three dinners")
k2 = Check("Soak dal on Sunday", "Saves 15 minutes on Monday")
btn1 = ActionButton("Plan a Jaipur trip instead", @ToAssistant("Full plan"))`,
};

const FOLLOW_UPS = {
  'Make it cheaper': 'cheap',
  'More food stops': 'food',
  'Slower pace': 'slow',
  'Full plan': 'jaipur',
  'Back to the full plan': 'jaipur',
};

function customProgram(topic) {
  const safe = topic.replace(/"/g, "'").slice(0, 80) || 'Your plan';
  return `root = Board("${safe}", "Generated as OpenUI Lang, then rendered as a board.", [s1, a, b, c, k1, k2, btn1])
s1 = Stat("First step", "Today", "small enough to actually start")
a = Stop("Step 1", "Define done", "Write what success looks like in one line.", "10 min")
b = Stop("Step 2", "Do the smallest version", "Ship the draft, then improve it in public.", "1 hour")
c = Stop("Step 3", "Review and remix", "Use the buttons on this board to iterate.", "15 min")
k1 = Check("Tell one person", "Accountability beats motivation")
k2 = Check("Set a deadline", "A board without a date is a wish")
btn1 = ActionButton("Plan a Jaipur trip instead", @ToAssistant("Full plan"))`;
}

const SCENARIOS = [
  { key: 'jaipur', label: 'Plan 2 days in Jaipur' },
  { key: 'laptop', label: 'Compare laptops under Rs 70,000' },
  { key: 'meal', label: 'Plan weeknight meals' },
];

function App() {
  const [program, setProgram] = useState(PROGRAMS.jaipur);
  const [streamed, setStreamed] = useState('');
  const [streaming, setStreaming] = useState(true);
  const [prompt, setPrompt] = useState('');
  const [notice, setNotice] = useState('');
  const [errors, setErrors] = useState([]);
  const timer = useRef(null);

  const systemPrompt = useMemo(() => {
    try {
      return typeof library.prompt === 'function' ? library.prompt() : '';
    } catch {
      return '';
    }
  }, []);

  // Stream the program line by line, exactly as an LLM response would arrive,
  // so the board assembles itself instead of appearing all at once.
  useEffect(() => {
    const lines = program.split('\n');
    let index = 0;
    setStreamed('');
    setStreaming(true);
    setErrors([]);
    clearInterval(timer.current);
    timer.current = setInterval(() => {
      index += 1;
      setStreamed(lines.slice(0, index).join('\n'));
      if (index >= lines.length) {
        clearInterval(timer.current);
        setStreaming(false);
      }
    }, 90);
    return () => clearInterval(timer.current);
  }, [program]);

  function load(next, message) {
    setNotice(message || '');
    setProgram(next);
  }

  function onAction(event) {
    const message = event.humanFriendlyMessage || '';
    const key = FOLLOW_UPS[message];
    if (key) {
      load(PROGRAMS[key], `Follow-up received via OpenUI action: "${message}"`);
    } else if (message) {
      setNotice(`Action received: "${message}"`);
    }
  }

  return (
    <main className="page">
      <header className="hero">
        <p className="eyebrow">Burn the Chat · OpenUI Buildathon</p>
        <h1>TripBoard</h1>
        <p className="lede">
          Chat answers are walls of text. TripBoard burns the chat: the answer
          is written in <strong>OpenUI Lang</strong>, streamed line by line,
          and rendered as an interactive board you can tick, compare and remix.
        </p>
      </header>

      <section className="ask" aria-label="Ask for a board">
        <div className="chips">
          {SCENARIOS.map((scenario) => (
            <button
              key={scenario.key}
              onClick={() => load(PROGRAMS[scenario.key])}
            >
              {scenario.label}
            </button>
          ))}
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            load(customProgram(prompt.trim()));
          }}
        >
          <input
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="Or ask for anything: learn guitar in 30 days…"
            aria-label="Ask for a board"
          />
          <button type="submit">Build my board</button>
        </form>
        {notice && <p className="notice">{notice}</p>}
      </section>

      <Renderer
        library={library}
        response={streamed}
        isStreaming={streaming}
        onAction={onAction}
        onError={(nextErrors) => setErrors(nextErrors || [])}
      />

      <section className="inspector">
        <h2>Under the board: the OpenUI Lang</h2>
        <p>
          Edit the program and the board re-renders live. Break a line and the
          renderer reports the error instead of crashing.
        </p>
        <textarea
          value={program}
          spellCheck="false"
          rows={14}
          onChange={(event) => {
            clearInterval(timer.current);
            setStreaming(false);
            setProgram(event.target.value);
            setStreamed(event.target.value);
          }}
          aria-label="OpenUI Lang program"
        />
        {errors.length > 0 && (
          <pre className="errors">{JSON.stringify(errors, null, 2)}</pre>
        )}
        {systemPrompt && (
          <details>
            <summary>System prompt generated from the component library</summary>
            <pre>{systemPrompt}</pre>
          </details>
        )}
      </section>

      <footer>
        Built with @openuidev/react-lang. This demo uses a local generator that
        emits OpenUI Lang so it runs with no API key; swap it for any LLM
        prompted with the library system prompt above.
      </footer>
    </main>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
