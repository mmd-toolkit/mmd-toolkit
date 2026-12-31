/**
 * The words that a timeline reads as the keyword of a title or a section once
 * whitespace follows them, in lower case.
 */
export const timelineKeywordWords: readonly string[] = ["title", "section"]

/**
 * The keywords that are printed in the form of the examples in the
 * documentation of the pinned mermaid.js (docs/compatibility.md, Spellings that
 * are drawn the same), by the diagram type and the keyword in lower case.
 * mermaid.js reads these keywords in any case, and a text with the keyword in
 * another case has the same Db and draws the same figure. A keyword is listed
 * where the examples use one form at least twice as often as any other, and
 * where the examples do not use it and the grammar decides its case
 * (docs/printed-form.md, Forms decided under rule 4). One that another case
 * changes the Db or the figure of (`left` and `right` of a note in a state
 * diagram, `class` in a class diagram), or that a version that counts reads as
 * an entity (`direction`, `subgraph`, and `end` of an ER diagram;
 * docs/compatibility.md, Forms kept for versions of mermaid.js that count), are
 * not listed and stay as written. So are `style` and `classDef`: mermaid.js
 * removes the last `;` of a line that has them in this case before it reads a
 * `:`, a `#`, and a `;` that follow in this order, and the line is read as a
 * whole after the directives and comments are removed, so no rule on the line
 * of the keyword can tell whether another case reads it the same;
 * `erStyleKeywordSpellings` lists them for ER diagrams, which print them.
 */
export const keywordSpellings: Readonly<
  Record<string, Readonly<Record<string, string>>>
> = {
  gantt: {
    accdescr: "accDescr",
    acctitle: "accTitle",
    axisformat: "axisFormat",
    call: "call",
    click: "click",
    dateformat: "dateFormat",
    excludes: "excludes",
    friday: "friday",
    href: "href",
    includes: "includes",
    inclusiveenddates: "inclusiveEndDates",
    monday: "monday",
    saturday: "saturday",
    section: "section",
    sunday: "sunday",
    thursday: "thursday",
    tickinterval: "tickInterval",
    title: "title",
    todaymarker: "todayMarker",
    tuesday: "tuesday",
    wednesday: "wednesday",
    weekday: "weekday",
    weekend: "weekend",
  },
  journey: {
    section: "section",
    title: "title",
  },
  kanban: {
    "::icon(": "::icon(",
  },
  mindmap: {
    "::icon(": "::icon(",
  },
  quadrantChart: {
    accdescr: "accDescr",
    acctitle: "accTitle",
    classdef: "classDef",
    "quadrant-1": "quadrant-1",
    "quadrant-2": "quadrant-2",
    "quadrant-3": "quadrant-3",
    "quadrant-4": "quadrant-4",
    title: "title",
    "x-axis": "x-axis",
    "y-axis": "y-axis",
  },
  requirement: {
    analysis: "analysis",
    bt: "BT",
    class: "class",
    contains: "contains",
    copies: "copies",
    demonstration: "demonstration",
    derives: "derives",
    designconstraint: "designConstraint",
    direction: "direction",
    docref: "docRef",
    element: "element",
    functionalrequirement: "functionalRequirement",
    high: "high",
    id: "id",
    inspection: "inspection",
    interfacerequirement: "interfaceRequirement",
    low: "low",
    lr: "LR",
    medium: "medium",
    performancerequirement: "performanceRequirement",
    physicalrequirement: "physicalRequirement",
    refines: "refines",
    requirement: "requirement",
    risk: "risk",
    rl: "RL",
    satisfies: "satisfies",
    tb: "TB",
    test: "test",
    text: "text",
    traces: "traces",
    type: "type",
    verifies: "verifies",
    verifymethod: "verifymethod",
  },
  sequence: {
    activate: "activate",
    actor: "actor",
    alt: "alt",
    and: "and",
    as: "as",
    autonumber: "autonumber",
    box: "box",
    break: "break",
    create: "create",
    critical: "critical",
    deactivate: "deactivate",
    destroy: "destroy",
    else: "else",
    end: "end",
    left: "left",
    link: "link",
    links: "links",
    loop: "loop",
    note: "Note",
    of: "of",
    opt: "opt",
    option: "option",
    over: "over",
    par: "par",
    participant: "participant",
    rect: "rect",
    right: "right",
  },
  stateDiagram: {
    "<<choice>>": "<<choice>>",
    "<<fork>>": "<<fork>>",
    "<<join>>": "<<join>>",
    accdescr: "accDescr",
    acctitle: "accTitle",
    as: "as",
    bt: "BT",
    class: "class",
    description: "description",
    direction: "direction",
    empty: "empty",
    end: "end",
    hide: "hide",
    lr: "LR",
    note: "note",
    rl: "RL",
    scale: "scale",
    state: "state",
    tb: "TB",
    width: "width",
  },
  timeline: {
    accdescr: "accDescr",
    acctitle: "accTitle",
    section: "section",
    title: "title",
  },
  usecase: {
    extend: "extend",
    include: "include",
  },
  venn: {
    set: "set",
    text: "text",
    title: "title",
    union: "union",
  },
  xychart: {
    accdescr: "accDescr",
    acctitle: "accTitle",
    bar: "bar",
    line: "line",
    title: "title",
    "x-axis": "x-axis",
    "y-axis": "y-axis",
  },
}

/**
 * The keywords of the statements that style an ER diagram, in the form of the
 * examples, by the keyword in lower case. mermaid.js 10.9.8 has none of these
 * statements and reads their words as entities, whose names keep their case, and
 * in the body of a subgraph mermaid.js lists the keyword as a node, so they are
 * printed so only where `findTokenRespellings` says (docs/er.md, Whitespace
 * between tokens).
 */
export const erClassKeywordSpellings: Readonly<Record<string, string>> = {
  class: "class",
}

/**
 * The same for `classDef` and `style`, which are printed so only where the text
 * holds no `#` besides: there mermaid.js removes no `;` in either case (see
 * `keywordSpellings`). Formatting adds and removes no `#`, so a second
 * formatting decides the same.
 */
export const erStyleKeywordSpellings: Readonly<Record<string, string>> = {
  classdef: "classDef",
  style: "style",
}
