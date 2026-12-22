(function (J) {
  const KEY = "jingzhi:1",
    delay = 48 * 3600000;
  function fresh() {
    return { version: 1, records: [], lessons: {}, log: [] };
  }
  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY));
      if (
        data?.version === 1 &&
        data.lessons &&
        [data.records, data.log].every(Array.isArray)
      )
        return data;
    } catch {}
    return fresh();
  }
  function save(data) {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }
  function lesson(state, id) {
    return (state.lessons[id] ??= {
      rule: "old",
      phase: 0,
      note: "",
      round: 1,
    });
  }
  function attempt(state, id, rule, now = Date.now()) {
    const l = lesson(state, id),
      result = J.trial(id, rule);
    const entry = {
      id,
      round: l.round,
      at: now,
      kind: "teach",
      rule,
      pass: result.pass,
      passed: result.hidden.filter((z) => z.pass).length,
    };
    state.log.push(entry);
    l.last = rule;
    if (result.pass) {
      l.rule = rule;
      l.phase = 2;
    }
    return result;
  }
  function submit(state, id, index, value, now = Date.now()) {
    const l = lesson(state, id),
      later = l.phase === 4;
    if (l.phase !== 3 && !later) throw Error("请先通过教学验收");
    if (later && !(l.due <= now)) throw Error("尚未到复测时间");
    const kind = later ? "review" : "quiz",
      g = J.grade(id, later, index, value);
    const first = !state.log.some(
      (e) => e.id === id && e.round === l.round && e.kind === kind,
    );
    const event = {
      id,
      round: l.round,
      at: now,
      kind,
      index,
      value: Number(value),
      first,
      ...g,
    };
    state.log.push(event);
    l.outcome = event;
    if (g.pass) {
      if (!later) l.due = now + delay;
      l.phase = later ? 5 : 4;
    }
    return event;
  }
  J.store = { KEY, fresh, load, save, lesson, attempt, submit, delay };
})((globalThis.JZ ??= {}));
