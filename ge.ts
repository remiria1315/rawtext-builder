
type Translate = {
  key: string;
  with: (RawText | string)[];
};

type Branch = {
  branchs: (RawText | string)[];
  by: { player: string; object: string };
};

type Ternary = {
  by: { player: string; object: string };
  b: RawText;
  c: RawText;
};

type RawText = {
  text?: string;
  translate?: Translate;
  score?: {
    name: string;
    objective: string;
  };
  group?: RawText[];
  ternary?: Ternary;
  branch?: Branch;
};
/*
Translateの実装:
{
  "translate": $key,
  "with": $with
}

branchの実装:

{
  "translate": "%%%%s",
  "with": {
    "rawtext": [
      {
        "score": {"name": $by.player, "objective": $by.object}
      },
      $branchs[0],
      $branchs[1],...
    ]
  }
}

 Ternary:
{
  "translate": "%%%%s",
  "with": {
    "rawtext": [
      {
        "score": {"name": $by.player, "objective": $by.object}
      },
      $b,
      $c
    ]
  }
}

text: {"text": "text"}
score: {"score": {"name": "namae", "objective": "object no namae"}}


*/
interface RawRawText {
  rawtext: object[];
}
function rawtext(objects: object[]) {
  return {
    rawtext: objects
  }
}
function pushText(rawtext: RawRawText, text: string) {
  return rawtext?.rawtext.push({ "text": text })
}
function pushTranslate(rawtext: RawRawText, key: string, _with: (string | RawText)[]) {
  return rawtext?.rawtext.push({
    translate: key,
    with: _with
  });
}
function pushScore(rawtext: RawRawText, name: string, objective: string) {
  return rawtext?.rawtext.push({
    score: {
      name: name,
      objective: objective
    }
  })
}
function group(objects: any[]) {
  return {
    translate: "%s".repeat(objects.length),
    with: {
      rawtext: objects
    }
  }
}
function pushGroup(rawtext: RawRawText, objects: RawRawText[]) {
  return rawtext?.rawtext.push({
    translate: "%s".repeat(objects.length),
    with: {
      rawtext: objects
    }
  })
}
function pushTernary(rawtext: RawRawText, by: { player: string, object: string }, b: RawRawText, c: RawRawText) {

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
  })
}
function pushBranch(rawtext: RawRawText, by: { player: string, object: string }, branchs: RawRawText[]) {
  return rawtext?.rawtext.push({
    "translate": "%%%%s",
    "with": {
      "rawtext": [
        {
          "score": { "name": by.player, "objective": by.object }
        },
        ...branchs.map((b) => group(b.rawtext))
      ]
    }
  })
}
function generateJSON(items: RawText[]): RawRawText {
  const root: RawRawText = { rawtext: [] };

  for (const item of items) {
    if (item.text) pushText(root, item.text);
    if (item.score) pushScore(root, item.score.name, item.score.objective);
    if (item.translate) pushTranslate(root, item.translate.key, item.translate.with);

    if (item.group) {
      pushGroup(root, item.group.map(g => generateJSON([g])));
    }

    if (item.ternary) {
      pushTernary(root, item.ternary.by, generateJSON([item.ternary.b]), generateJSON([item.ternary.c]));
    }

    if (item.branch) {
      pushBranch(root, item.branch.by, item.branch.branchs.map(b =>
        typeof b === 'string' ? { rawtext: [{ text: b }] } : generateJSON([b])
      ));
    }
  }
  return root;
}



const roleDisplay = generateJSON([
  {
    text: "Role: "
  },
  {
    branch: {
      by: { player: "@p", object: "role" },
      branchs: [
        { text: "Visitor" },      // role = 0
        { text: "New User" },     // role = 1
        { text: "User" },         // role = 2
        { text: "Known User" },   // role = 3
        { text: "Trusted User" }  // role = 4
      ]
    }
  }
]);

console.log(JSON.stringify(roleDisplay));