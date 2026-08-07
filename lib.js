/**
 * @param {object[]} objects
 * @returns {{ rawtext: object[]; }}
 */
function rawtext(objects) {
  return {
    rawtext: objects
  };
}
/**
 * @param {RawRawText} rawtext
 * @param {string} text
 * @returns {number}
 */
function pushText(rawtext, text) {
  return rawtext?.rawtext.push({ "text": text });
}
/**
 * @param {RawRawText} rawtext
 * @param {string} key
 * @param {(string | RawText)[]} _with
 * @returns {number}
 */
function pushTranslate(rawtext, key, _with) {
  return rawtext?.rawtext.push({
    translate: key,
    with: _with
  });
}
/**
 * @param {RawRawText} rawtext
 * @param {string} name
 * @param {string} objective
 * @returns {number}
 */
function pushScore(rawtext, name, objective) {
  return rawtext?.rawtext.push({
    score: {
      name: name,
      objective: objective
    }
  });
}
/**
 * @param {any[]} objects
 * @returns {{ translate: string; with: { rawtext: any[]; }; }}
 */
function group(objects) {
  return {
    translate: "%s".repeat(objects.length),
    with: {
      rawtext: objects
    }
  };
}
/**
 * @param {RawRawText} rawtext
 * @param {RawRawText[]} objects
 * @returns {number}
 */
function pushGroup(rawtext, objects) {
  return rawtext?.rawtext.push({
    translate: "%s".repeat(objects.length),
    with: {
      rawtext: objects
    }
  });
}
/**
 * @param {RawRawText} rawtext
 * @param {{ player: string, object: string }} by
 * @param {RawRawText} b
 * @param {RawRawText} c
 * @returns {number}
 */
function pushTernary(rawtext, by, b, c) {
  return rawtext?.rawtext.push({
    "translate": "%%%%s",
    "with": {
      "rawtext": [
        {
          "score": { "name": by.player, "objective": by.object }
        },
        group(b.rawtext),
        group(c.rawtext)
      ]
    }
  });
}
/**
 * @param {RawRawText} rawtext
 * @param {{ player: string, object: string }} by
 * @param {RawRawText[]} branchs
 * @returns {number}
 */
function pushBranch(rawtext, by, branchs) {
  return rawtext?.rawtext.push({
    "translate": "%%%%s",
    "with": {
      "rawtext": [
        {
          "score": { "name": by.player, "objective": by.object }
        },
        // group() を使わず、各 branch の要素を直接並べる
        ...branchs.flatMap((b) => b.rawtext)
      ]
    }
  });
}
/**
 * @param {RawText[]} items
 * @returns {RawRawText}
 */
function generateJSON(items) {
  const root = { rawtext: [] };
  for (const item of items) {
    if (item.text)
      pushText(root, item.text);
    if (item.score)
      pushScore(root, item.score.name, item.score.objective);
    if (item.translate)
      pushTranslate(root, item.translate.key, item.translate.with);
    if (item.group) {
      pushGroup(root, item.group.map(g => generateJSON([g])));
    }
    if (item.ternary) {
      pushTernary(root, item.ternary.by, generateJSON([item.ternary.b]), generateJSON([item.ternary.c]));
    }
    if (item.branch) {
      pushBranch(root, item.branch.by, item.branch.branchs.map(b => typeof b === 'string' ? { rawtext: [{ text: b }] } : generateJSON([b])));
    }
  }
  return root;
}
const roleDisplay = generateJSON([
  {
    branch: {
      by: { player: "@s", object: "time" },
      branchs: [
        { "text": "§a=§b=§c=§d=§e=§f=" },
        { "text": "§f=§a=§b=§c=§d=§e=" },
        { "text": "§e=§f=§a=§b=§c=§d=" },
        { "text": "§d=§e=§f=§a=§b=§c=" },
        { "text": "§c=§d=§e=§f=§a=§b=" },
        { "text": "§b=§c=§d=§e=§f=§a=" },
      ]
    }
  }
]);
console.log("execute as @a run titleraw @a actionbar " + JSON.stringify(roleDisplay));
/**
 * @typedef {Object} Translate
 * @property {string} key
 * @property {(RawText | string)[]} with
 */
/**
 * @typedef {Object} Branch
 * @property {(RawText | string)[]} branchs
 * @property {Object} by
 * @property {string} by.player
 * @property {string} by.object
 */
/**
 * @typedef {Object} Ternary
 * @property {Object} by
 * @property {string} by.player
 * @property {string} by.object
 * @property {RawText} b
 * @property {RawText} c
 */
/**
 * @typedef {Object} RawText
 * @property {string} [text]
 * @property {Translate} [translate]
 * @property {Object} [score]
 * @property {string} score.name
 * @property {string} score.objective
 * @property {RawText[]} [group]
 * @property {Ternary} [ternary]
 * @property {Branch} [branch]
 */
/**
 * @typedef {Object} RawRawText
 * @property {object[]} rawtext
 */
