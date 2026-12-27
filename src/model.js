// 只有训练集决定词表、文档频率和相似案例。保留 C 运算符，避免把 <= 和 < 混为一谈。
(function (J) {
  function terms({ title, code }) {
    const t =
      (title + " " + code)
        .toLowerCase()
        .match(
          /[一-龥]+|[a-z_]\w*|\d+(?:\.\d+)?|<=|>=|==|\+\+|--|[\/<>+=*?\[\]-]/g,
        ) || [];
    const out = [];
    for (const s of t) {
      if (/[一-龥]/.test(s)) {
        out.push(...s);
        for (let i = 1; i < s.length; i++) out.push(s.slice(i - 1, i + 1));
      } else out.push(s);
    }
    // 相邻的操作记号保留局部结构
    for (let i = 1; i < t.length; i++) out.push(t[i - 1] + " " + t[i]);
    return out;
  }
  function fit(cases = J.cases) {
    const samples = cases.filter((o) => o.set === "train");
    const df = new Map();
    for (const s of samples)
      for (const w of new Set(terms(s))) df.set(w, (df.get(w) || 0) + 1);
    function vector(v) {
      const m = new Map();
      let norm = 0;
      for (const w of terms(v)) if (df.has(w)) m.set(w, (m.get(w) || 0) + 1);
      for (const [w, n] of m) {
        const weight =
          (1 + Math.log(n)) *
          (1 + Math.log((1 + samples.length) / (1 + df.get(w))));
        m.set(w, weight);
        norm += weight * weight;
      }
      if (norm) for (const [w, n] of m) m.set(w, n / Math.sqrt(norm));
      return m;
    }
    const bank = samples.map((item) => ({ item, v: vector(item) }));
    return function classify(query) {
      const x = vector(query);
      const near = bank
        .map(({ item, v }) => {
          let score = 0;
          for (const [term, val] of x) score += val * (v.get(term) || 0);
          return { item, v, score: Math.min(1, score) };
        })
        .filter((n) => n.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map(({ item, v, score }) => {
          // 归一化向量的逐词乘积之和等于余弦相似度。只解释入选的近邻。
          const evidence = [];
          for (const [term, val] of x) {
            if (v.has(term)) evidence.push({ term, weight: val * v.get(term) });
          }
          evidence.sort((a, b) => b.weight - a.weight);
          return { item, score, evidence };
        });
      const votes = {};
      for (const { item } of near)
        votes[item.topic] = (votes[item.topic] || 0) + 1;
      const winner = Object.keys(votes).find((k) => votes[k] >= 2);
      return { near, votes, topic: winner || null };
    };
  }
  function evaluate(cases = J.cases) {
    const classify = fit(cases),
      rows = cases
        .filter((s) => s.set === "test")
        .map((s) => ({ item: s, ...classify(s) }));
    return {
      rows,
      correct: rows.filter((x) => x.topic === x.item.topic).length,
      unknown: rows.filter((x) => !x.topic).length,
    };
  }
  J.model = { fit, evaluate, terms };
})((globalThis.JZ ??= {}));
