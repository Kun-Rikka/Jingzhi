(function (J) {
  // “像哪种说法”和“规则是否有效”分开处理。只查询本专题现有规则。
  const normalize = (s) => s.toLowerCase().replace(/[−－]/g, "-").replace(/([<=>-])\s+/g, "$1");
  const indexes = new Map();
  function build(id) {
    const docs = J.lessons[id].rules.flatMap(([key]) =>
      (J.rulePhrases[id]?.[key] || []).map((text) => ({
        topic: key, title: normalize(text), code: "", set: "train", text,
      })));
    return J.model.fit(docs);
  }
  function suggest(id, note) {
    const instruction = note.trim().split(/(?:^|[。；\n])\s*做法[：:]/);
    if (instruction.length > 2) return null;
    const title = normalize(instruction.at(-1).trim());
    if (title.length < 4 || /不|别|错|没|否|还是|或者|而非|[？?]/.test(title)) return null;
    if (!indexes.has(id)) indexes.set(id, build(id));
    const { near } = indexes.get(id)({ title, code: "" });
    const best = near[0];
    if (!best) return null;
    const topic = best.item.topic;
    const other = near.find((n) => n.item.topic !== topic);
    // 这里的门槛是保守的交互选择，并非实测正确率或模型概率。
    if (best.score < 0.45 || (other && best.score - other.score < 0.1)) return null;
    // 边界和先后次序仅差一个词就会改变含义。检测冲突后放弃推荐。
    if (id === "bounds") {
      const bound = /n\s*-\s*1|最后一项之前/.test(title) ? "patch"
        : /<=|小于等于|最后访问下标/.test(title) ? "old"
        : /<|小于|之前停/.test(title) ? "stop" : null;
      if (!bound || bound !== topic) return null;
    }
    if (id === "extreme") {
      const hints = [/首|第一|a\[0\]/, /负一百|-100(?!\d)/, /零|(?:^|[^\d\[-])0(?!\d)/];
      const matches = ["first","patch","old"].filter((_, i) => hints[i].test(title));
      if (matches.length !== 1 || matches[0] !== topic) return null;
    }
    if (id === "division") {
      const timing = /先.*转.*再.*除|除法前/.test(title) ? "cast"
        : /先.*除.*再.*转|除法后|整数商转换/.test(title) ? "patch"
        : /直接|接收/.test(title) ? "old" : null;
      if (timing !== topic) return null;
    }
    return { key: topic, example: best.item.text, score: best.score };
  }
  J.suggest = suggest;
})(globalThis.JZ);
