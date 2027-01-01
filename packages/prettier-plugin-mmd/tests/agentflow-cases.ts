/** Fixed escaped cases; only corpus fixtures may contain invisible characters. */
import type { Options } from "prettier"

export interface AgentflowCase {
  readonly name: string
  readonly input: string
  readonly output: string
  readonly options?: Options
}

export const agentflowCases: readonly AgentflowCase[] = [
  {
    name: "agentflow: U+00A0 before a dropped `;` after a quoted connector name",
    input: 'agentflow-beta TB\nconnector "s"\u00a0;\nB\n',
    output: "agentflow-beta TB\n  connector s\n  B\n",
  },
  {
    name: "agentflow: U+3000 before two `;` after a connector name",
    input: "agentflow-beta TB\nconnector s\u3000;;\n",
    output: "agentflow-beta TB\n  connector s\n",
  },
  {
    name: "agentflow: U+FEFF before a `;` after the quoted name of a flow",
    input: 'agentflow-beta TB\nflow "s"\ufeff;\nA\nend\n',
    output: "agentflow-beta TB\n  flow s\n    A\n  end\n",
  },
  {
    name: "agentflow: a vertical tab before a `;` at the end of the text",
    input: "agentflow-beta TB\nconnector s\u000b;",
    output: "agentflow-beta TB\n  connector s\n",
  },
  {
    name: "agentflow: U+00A0 before a `;` that a statement follows",
    input: "agentflow-beta TB\nconnector s\u00a0;B\n",
    output: "agentflow-beta TB\n  connector s\n  B\n",
  },
  {
    name: "agentflow: U+00A0 before a `;` that a comment follows",
    input: "agentflow-beta TB\nconnector s\u00a0; %% c\nB\n",
    output: "agentflow-beta TB\n  connector s\u00a0 %% c\n  B\n",
  },
  {
    name: "agentflow: U+00A0 before a `;` on a line with a style word",
    input: 'agentflow-beta TB\nA[style:#x]; connector "s"\u00a0;\n',
    output: 'agentflow-beta TB\n  A["style:#x"]\n  connector s\n',
  },
  {
    name: "agentflow: U+00A0 before the dropped `;` that spaces follow, after a style word",
    input: "agentflow-beta TB\nA[style:#x]; connector s\u00a0;  \n",
    output: 'agentflow-beta TB\n  A["style:#x"]\n  connector s\n',
  },
  {
    name: "agentflow: U+00A0 after an ignored `;` at the end of a connector name",
    input: "agentflow-beta TB\nA[style:#x]; connector s;\u00a0\n",
    output: 'agentflow-beta TB\n  A["style:#x"]\n  connector s\n',
  },
  {
    name: "agentflow: U+00A0 after an ignored `;` in the name of a connector alone on its line",
    input: "agentflow-beta TB\nconnector style:#x;\u00a0\nB\n",
    output: "agentflow-beta TB\n  connector style:#x\n  B\n",
  },
  {
    name: "agentflow: U+00A0 at the end of a name on a kept line, before a `;` and a statement",
    input: "agentflow-beta TB\nA-->click;connector F\u00a0;B\n",
    output: "agentflow-beta TB\n  A --> click;connector F\u00a0;B\n",
  },
  {
    name: "agentflow: a form feed between an ignored `;` and the title of a connector",
    input: "agentflow-beta TB\nconnector style:#x ;\f[T]\n",
    output: 'agentflow-beta TB\n  connector style:#x["T"]\n',
  },
  {
    name: "agentflow: U+00A0 between an ignored `;` and the data block of a connector",
    input: "agentflow-beta TB\nconnector style:#x ;\u00a0@{ shape: rect }\n",
    output: "agentflow-beta TB\n  connector style:#x@{ shape: rect }\n",
  },
  {
    name: "agentflow: U+2028 between an ignored `;` and the title of a connector",
    input: "agentflow-beta TB\nconnector style:#x ;\u2028[T]\n",
    output: "agentflow-beta TB\n  connector style:#x ;\u2028[T]\n",
  },
  {
    name: "agentflow: U+2028 before the title of a flow after an ignored `;`",
    input: "agentflow-beta TB\nflow style:#x ;\u2028[T]\nend\n",
    output: "agentflow-beta TB\n  flow style:#x ;\u2028[T]\n  end\n",
  },
  {
    name: "agentflow: U+2028 within the title of a flow after an ignored `;`",
    input: "agentflow-beta TB\nflow style:#x ;[T\u2028U]\nend\n",
    output: "agentflow-beta TB\n  flow style:#x;[T\u2028U]\n  end\n",
  },
  {
    name: "agentflow: a U+2028 before the text of a description block after a style word",
    input: 'agentflow-beta TB\nA["style;"];accDescr {\u2028 :#x;}\n',
    output: 'agentflow-beta TB\n  A["style;"];accDescr {\u2028 :#x;}\n',
  },
  {
    name: "agentflow: an empty line before directives on the line of end after an erased click",
    input:
      'agentflow-beta TB\nflow Alpha\nclick A href click "/go"\n\n%%{wrap}%% end\n',
    output:
      'agentflow-beta TB\n  flow Alpha\n    click A href click "/go"\n\n    %%{wrap}%%\n  end\n',
  },
  {
    name: "agentflow: a semicolon line and an empty line before directives on the line of end",
    input:
      'agentflow-beta TB\nflow Alpha\nclick A href click "/go"\n;\n\n%%{wrap}%% end',
    output:
      'agentflow-beta TB\n  flow Alpha\n    click A href click "/go"\n\n    %%{wrap}%%\n  end\n',
  },
  {
    name: "agentflow: a space after an ignored semicolon that ends a click id",
    input: "agentflow-beta TB\nA[style:#x]-->click;connector click #x;  \nB\n",
    output:
      "agentflow-beta TB\n  A[style:#x] --> click;connector click #x; \n  B\n",
  },
  {
    name: "agentflow: a space after an ignored semicolon that ends a click id in a flow heading",
    input: "agentflow-beta TB\nA[style:#x]-->click;flow click #x;  \nB\nend\n",
    output:
      "agentflow-beta TB\n  A[style:#x] --> click;flow click #x; \n    B\n  end\n",
  },
  {
    name: "agentflow: a space after a click id before a comment line",
    input:
      "agentflow-beta TB\nA[style:#x]-->click;connector click #x;  \n%% c\nB\n",
    output:
      "agentflow-beta TB\n  A[style:#x] --> click;connector click #x; \n  %% c\n  B\n",
  },
  {
    name: "agentflow: a space after a click id before an empty line and end",
    input:
      "agentflow-beta TB\nflow f\nA[style:#x]-->click;connector click #x;  \n\nend\n",
    output:
      "agentflow-beta TB\n  flow f\n    A[style:#x] --> click;connector click #x; \n  end\n",
  },
  {
    name: "agentflow: a space after a click id before an empty line at the start of a flow body",
    input:
      "agentflow-beta TB\nA[style:#x]-->click;flow click #x;  \n\nB\nend\n",
    output:
      "agentflow-beta TB\n  A[style:#x] --> click;flow click #x; \n    B\n  end\n",
  },
  {
    name: "agentflow: no space after a click id before an empty line",
    input:
      "agentflow-beta TB\nA[style:#x]-->click;connector click #x;  \n\nB\n",
    output:
      "agentflow-beta TB\n  A[style:#x] --> click;connector click #x;\n\n  B\n",
  },
  {
    name: "agentflow: no space after a click id before a directive line",
    input:
      "agentflow-beta TB\nA[style:#x]-->click;connector click #x;  \n%%{wrap}%%\nB\n",
    output:
      "agentflow-beta TB\n  A[style:#x] --> click;connector click #x;\n  %%{wrap}%%\n  B\n",
  },
  {
    name: "agentflow: no space after a click id at the end of the text",
    input: "agentflow-beta TB\nA[style:#x]-->click;connector click #x;  \n",
    output: "agentflow-beta TB\n  A[style:#x] --> click;connector click #x;\n",
  },
  {
    name: "agentflow: no space added after a click id that whitespace ends before the semicolon",
    input: "agentflow-beta TB\nA[style:#x]-->click;connector click #x ;  \nB\n",
    output:
      "agentflow-beta TB\n  A[style:#x] --> click;connector click #x ;\n  B\n",
  },
  {
    name: "agentflow: a space after a click id on a line printed as written",
    input:
      "agentflow-beta TB\nA-->click;style A fill: red;B:[#z];%%{x\u2028}%%connector click #x;  \nB\n",
    output:
      "agentflow-beta TB\n  A-->click;style A fill: red;B:[#z];%%{x\u2028}%%connector click #x; \n  B\n",
  },
  {
    name: "agentflow: no space after a click id before an empty line on a line printed as written",
    input:
      "agentflow-beta TB\nA-->click;style A fill: red;B:[#z];%%{x\u2028}%%connector click #x;  \n\nB\n",
    output:
      "agentflow-beta TB\n  A-->click;style A fill: red;B:[#z];%%{x\u2028}%%connector click #x;\n\n  B\n",
  },
  {
    name: "agentflow: no space after a name that needs none on a line printed as written",
    input:
      'agentflow-beta TB\nA-->click;style A fill: red;B:[#z];%%{x\u2028}%%connector I "" x%%{d}%%;  \nB\n',
    output:
      'agentflow-beta TB\n  A-->click;style A fill: red;B:[#z];%%{x\u2028}%%connector I "" x%%{d}%%;\n  B\n',
  },
  {
    name: "agentflow: a blank connector name with U+2028 before a semicolon and a comment",
    input: "agentflow-beta TB\nconnector \u2028  ;%% c\nB\n",
    output: "agentflow-beta TB\n  connector \u2028  ; %% c\n  B\n",
  },
  {
    name: "agentflow: an arrow before a flow heading on a line printed as written",
    input: "agentflow-beta TB\nA[style:#x]-->B;; flow F\nC\nend\n",
    output: "agentflow-beta TB\n  A[style:#x] --> B;; flow F\n    C\n  end\n",
  },
  {
    name: "agentflow: an arrow before a global heading on a line printed as written",
    input: "agentflow-beta TB\nA-->B;style A x:#z,y:z;; global\nC\nend\n",
    output:
      "agentflow-beta TB\n  A --> B;style A x:#z,y:z;; global\n    C\n  end\n",
  },
  {
    name: "agentflow: a style before U+2028 and a flow heading",
    input:
      "agentflow-beta TB\nstyle A fill:#abc,stroke:red\u2028; flow F\nC\nend\n",
    output:
      "agentflow-beta TB\n  style A fill: #abc, stroke: red\u2028; flow F\n    C\n  end\n",
  },
  {
    name: "agentflow: a space after a click id before a dropped line of a semicolon",
    input:
      "agentflow-beta TB\nA[style:#x]-->click;connector click #x;  \n;\nB\n",
    output:
      "agentflow-beta TB\n  A[style:#x] --> click;connector click #x; \n  B\n",
  },
  {
    name: "agentflow: no space after a click id before a comment line on a line printed as written",
    input:
      "agentflow-beta TB\nA-->click;style A fill: red;B:[#z];%%{x\u2028}%%connector click #x;  \n%% c\nB\n",
    output:
      "agentflow-beta TB\n  A-->click;style A fill: red;B:[#z];%%{x\u2028}%%connector click #x;\n  %% c\n  B\n",
  },
  {
    name: "agentflow: no space after a click id before an empty description block line",
    input:
      "agentflow-beta TB\nA[style:#x]-->click;connector click #x;  \naccDescr {} B\n",
    output:
      "agentflow-beta TB\n  A[style:#x] --> click;connector click #x;\n  accDescr {}\n  B\n",
  },
  {
    name: "agentflow: two spaces after a click and an empty string on a line printed as written",
    input:
      'agentflow-beta TB\nA-->click;style A fill: red;B:[#z];%%{x\u2028}%%connector click "";  \n',
    output:
      'agentflow-beta TB\n  A-->click;style A fill: red;B:[#z];%%{x\u2028}%%connector click "";  \n',
  },
  {
    name: "agentflow: a space after a click id before a directive and a semicolon that a flow prints",
    input:
      'agentflow-beta TB\nflow F\nA[style:#x]-->click;connector click #x;  \n%%{wrap}%% ;\nB\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow F\n    A[style:#x] --> click;connector click #x; \n    %%{wrap}%% ;\n    B\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: a space after a click id before a semicolon and a directive that a global prints",
    input:
      'agentflow-beta TB\nglobal\nA[style:#x]-->click;connector click #x;  \n; %%{wrap}%%\nB\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  global\n    A[style:#x] --> click;connector click #x; \n    ; %%{wrap}%%\n    B\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: no space after a click and an empty string before a directive line on a line printed as written",
    input:
      'agentflow-beta TB\nA-->click;style A fill: red;B:[#z];%%{x\u2028}%%connector click "";  \n%%{wrap}%%\nB\n',
    output:
      'agentflow-beta TB\n  A-->click;style A fill: red;B:[#z];%%{x\u2028}%%connector click "";\n  %%{wrap}%%\n  B\n',
  },
  {
    name: "agentflow: no space after a click and an empty string before an empty description block line on a line printed as written",
    input:
      'agentflow-beta TB\nA-->click;style A fill: red;B:[#z];%%{x\u2028}%%connector click "";  \naccDescr {}\nB\n',
    output:
      'agentflow-beta TB\n  A-->click;style A fill: red;B:[#z];%%{x\u2028}%%connector click "";\n  accDescr {}\n  B\n',
  },
  {
    name: "agentflow: a space after a click and an empty string that whitespace ends before a directive line on a line printed as written",
    input:
      'agentflow-beta TB\nA-->click;style A fill: red;B:[#z];%%{x\u2028}%%connector click "" ;  \n%%{wrap}%%\nB\n',
    output:
      'agentflow-beta TB\n  A-->click;style A fill: red;B:[#z];%%{x\u2028}%%connector click "" ; \n  %%{wrap}%%\n  B\n',
  },
  {
    name: "agentflow: no space after a blank connector name of spaces on a line printed as written",
    input:
      "agentflow-beta TB\nA-->click;style A fill: red;B:[#z];%%{x\u2028}%%connector \u00a0  ;  \nB\n",
    output:
      "agentflow-beta TB\n  A-->click;style A fill: red;B:[#z];%%{x\u2028}%%connector \u00a0  ;\n  B\n",
  },
  {
    name: "agentflow: a space after a blank connector name of one space on a line printed as written",
    input:
      "agentflow-beta TB\nA-->click;style A fill: red;B:[#z];%%{x\u2028}%%connector ;  \nB\n",
    output:
      "agentflow-beta TB\n  A-->click;style A fill: red;B:[#z];%%{x\u2028}%%connector ; \n  B\n",
  },
  {
    name: "agentflow: spaces after a blank flow name on a line printed as written",
    input:
      "agentflow-beta TB\nclassDef c fill:#abc\u00a0; flow ;    \nB\nend\n",
    output:
      "agentflow-beta TB\n  classDef c fill:#abc\u00a0; flow ;    \n    B\n  end\n",
  },
  {
    name: "agentflow: click id before taken EOF whitespace",
    input: "agentflow-beta TB\nconnector click A%%{x y\u00a0",
    output: "agentflow-beta TB\n  connector click A%%{x y\n",
  },
  {
    name: "agentflow: last U+00A0 part, other text in the name",
    input: 'agentflow-beta TB\nconnector I ""\u00a0;\nB\n',
    output: 'agentflow-beta TB\n  connector I ""\n  B\n',
  },
  {
    name: "agentflow: last U+00A0 part before a semicolon and a comment",
    input: 'agentflow-beta TB\nconnector I ""\u00a0;%% c\nB\n',
    output: 'agentflow-beta TB\n  connector I "" %% c\n  B\n',
  },
  {
    name: "agentflow: last U+2028 part before a semicolon and a comment",
    input: 'agentflow-beta TB\nconnector I ""\u2028;%% c\nB\n',
    output: 'agentflow-beta TB\n  connector I "" %% c\n  B\n',
  },
  {
    name: "agentflow: blank string before spaces, a semicolon and a comment",
    input: 'agentflow-beta TB\nconnector """ "  ;%% c\nB\n',
    output: 'agentflow-beta TB\n  connector """ " %% c\n  B\n',
  },
  {
    name: "agentflow: U+00A0 as the only text after a click id",
    input: 'agentflow-beta TB\nconnector click ""\n\u00a0;\nB\n',
    output: 'agentflow-beta TB\n  connector click ""\n\u00a0\n  B\n',
  },
  {
    name: "agentflow: U+00A0 and spaces as the only text before a semicolon",
    input: 'agentflow-beta TB\nconnector click ""\n\u00a0  ;%% c\nB\n',
    output: 'agentflow-beta TB\n  connector click ""\n\u00a0 %% c\n  B\n',
  },
  {
    name: "agentflow: U+00A0 after click, a directive, a semicolon and a comment",
    input: 'agentflow-beta TB\nconnector click ""\n\u00a0%%{x}%%  ;%% c\nB\n',
    output:
      'agentflow-beta TB\n  connector click ""\n\u00a0%%{x}%% %% c\n  B\n',
  },
  {
    name: "agentflow: a flow name on a line that ends in U+00A0 after a style",
    input:
      "agentflow-beta TB\nflow F%%{s}%%G  ; classDef c fill:red\u00a0\nB\nend\n",
    output:
      "agentflow-beta TB\n  flow F%%{s}%%G  ; classDef c fill:red\u00a0\n    B\n  end\n",
  },
  {
    name: "agentflow: spaces at the end of a line after a directive, after a connector name that ends in end",
    input:
      "agentflow-beta TB\nA[style:#x]; connector I %%{x}%% end  ; %%{y}%%  \nB\n",
    output:
      "agentflow-beta TB\n  A[style:#x]; connector I %%{x}%% end; %%{y}%%\n  B\n",
  },
  {
    name: "agentflow: spaces at the end of a line after a directive, after a flow name that a directive splits",
    input:
      "agentflow-beta TB\nA[style:#x]; flow x%%{x}%%y  ; %%{y}%%  \nB\nend\n",
    output:
      "agentflow-beta TB\n  A[style:#x]; flow x%%{x}%%y; %%{y}%%\n    B\n  end\n",
  },
  {
    name: "agentflow: spaces at the end of a line after two directives that touch, after a name that holds a directive",
    input:
      "agentflow-beta TB\nA[style:#x]; connector I %%{x}%% end  ; %%{y}%%%%{z}%%  \nB\n",
    output:
      "agentflow-beta TB\n  A[style:#x]; connector I %%{x}%% end; %%{y}%% %%{z}%%\n  B\n",
  },
  {
    name: "agentflow: spaces at the end of the text after a directive, after a name that holds a directive",
    input:
      "agentflow-beta TB\nA[style:#x]; connector I %%{x}%% end  ; %%{y}%%  ",
    output:
      "agentflow-beta TB\n  A[style:#x]; connector I %%{x}%% end; %%{y}%%\n",
  },
  {
    name: "agentflow: two directives apart after an ignored semicolon after a one-word name",
    input:
      "agentflow-beta TB\nA[style:#x]; connector x  ; %%{y}%% %%{z}%%\nB\n",
    output:
      "agentflow-beta TB\n  A[style:#x]; connector x  ; %%{y}%% %%{z}%%\n  B\n",
  },
  {
    name: "agentflow: a directive that touches an ignored semicolon at the end of a line, after a name that holds a directive",
    input:
      "agentflow-beta TB\nA[style:#x]; connector I %%{x}%% end  ;%%{y}%%  \nB\n",
    output:
      "agentflow-beta TB\n  A[style:#x]; connector I %%{x}%% end;%%{y}%%\n  B\n",
  },
  {
    name: "agentflow: two directives apart after an ignored semicolon after a name that holds a directive",
    input:
      "agentflow-beta TB\nA[style:#x]; connector I %%{x}%% end  ; %%{y}%% %%{z}%%  \nB\n",
    output:
      "agentflow-beta TB\n  A[style:#x]; connector I %%{x}%% end; %%{y}%% %%{z}%%\n  B\n",
  },
  {
    name: "agentflow: a directive and a comment after an ignored semicolon after a name that holds a directive",
    input:
      "agentflow-beta TB\nA[style:#x]; connector I %%{x}%% end  ; %%{y}%% %% c  \nB\n",
    output:
      "agentflow-beta TB\n  A[style:#x]; connector I %%{x}%% end; %%{y}%% %% c\n  B\n",
  },
  {
    name: "agentflow: an ignored semicolon after a name in a flow statement printed as written",
    input:
      "agentflow-beta TB\nA[style:#x]; flow I %%{x}%% end  ;  \nend;C[style:#z];;D\n",
    output:
      'agentflow-beta TB\n  A["style:#x"]\n  flow I %%{x}%% end  ;  \nend;C[style:#z];;D\n',
  },
  {
    name: "agentflow: an ignored semicolon and a comment after a name that holds a directive",
    input:
      "agentflow-beta TB\nA[style:#x]; flow Front e%%{x}%%nd ; %% c\nend\n",
    output:
      "agentflow-beta TB\n  A[style:#x]; flow Front e%%{x}%%nd; %% c\n  end\n",
  },
  {
    name: "agentflow: kept whitespace-only connector name ending a kept line",
    input: "agentflow-beta TB\nA[style:#x]-->click;connector ;\u00a0  \nB\n",
    output:
      "agentflow-beta TB\n  A[style:#x] --> click;connector ;\u00a0  \n  B\n",
  },
  {
    name: "agentflow: kept whitespace-only flow name ending a kept line",
    input: "agentflow-beta TB\nA[style:#x]-->click;flow ;\u00a0  \nA\nend\n",
    output:
      "agentflow-beta TB\n  A[style:#x] --> click;flow ;\u00a0  \n    A\n  end\n",
  },
  {
    name: "agentflow: spaces after U+2028 in a blank connector name before a line break",
    input: "agentflow-beta TB\nconnector %%{x}%% \u2028  \nB\n",
    output: "agentflow-beta TB\n  connector %%{x}%% \u2028  \n  B\n",
  },
  {
    name: "agentflow: spaces after U+2029 in a blank flow name before a line break",
    input: "agentflow-beta TB\nflow %%{x}%% \u2029  \nA\nend\n",
    output: "agentflow-beta TB\n  flow %%{x}%% \u2029  \n    A\n  end\n",
  },
  {
    name: "agentflow: spaces of a blank connector name at the end of the text",
    input: "agentflow-beta TB\nconnector %%{x}%% \u2028  ",
    output: "agentflow-beta TB\n  connector %%{x}%% \u2028  \n",
  },
  {
    name: "agentflow: spaces of a blank connector name before a dropped separator",
    input: "agentflow-beta TB\nconnector \u00a0  ;B\n",
    output: "agentflow-beta TB\n  connector \u00a0  \n  B\n",
  },
  {
    name: "agentflow: U+2028 and spaces of a blank name before a dropped separator",
    input: "agentflow-beta TB\nconnector %%{x}%% \u2028  ;B\n",
    output: "agentflow-beta TB\n  connector %%{x}%% \u2028  \n  B\n",
  },
  {
    name: "agentflow: tab of a blank connector name before a dropped separator",
    input: "agentflow-beta TB\nconnector\t\u00a0\t;B\n",
    output: "agentflow-beta TB\n  connector \u00a0\t\n  B\n",
  },
  {
    name: "agentflow: an ignored semicolon apart from a flow name that a directive splits, before a comment",
    input: "agentflow-beta TB\nA[style:#x]; flow Front e%%{x}%%nd ;%% c\nend\n",
    output:
      "agentflow-beta TB\n  A[style:#x]; flow Front e%%{x}%%nd;%% c\n  end\n",
  },
  {
    name: "agentflow: an ignored semicolon apart from a connector name that a directive splits, before a comment",
    input: "agentflow-beta TB\nA[style:#x]; connector glo%%{x}%%bal ;%% c\nB\n",
    output:
      "agentflow-beta TB\n  A[style:#x]; connector glo%%{x}%%bal;%% c\n  B\n",
  },
  {
    name: "agentflow: an ignored semicolon after a directive that follows a split keyword name, before a comment",
    input:
      "agentflow-beta TB\nA[style:#x]; flow Front e%%{x}%%nd %%{y}%% ;%% c\nend\n",
    output:
      "agentflow-beta TB\n  A[style:#x]; flow Front e%%{x}%%nd %%{y}%%;%% c\n  end\n",
  },
  {
    name: "agentflow: an ignored semicolon after a directive in a name that itself holds a style",
    input: 'agentflow-beta TB\nconnector style:#x "" %%{x}%%;  \nB\n',
    output: 'agentflow-beta TB\n  connector style:#x "" %%{x}%%;  \n  B\n',
  },
  {
    name: "agentflow: an ignored semicolon after a directive in a name of several parts that itself holds a style",
    input: 'agentflow-beta TB\nA; connector style:#x I "" J %%{y}%%;  \nB\n',
    output:
      'agentflow-beta TB\n  A\n  connector style:#x I "" J %%{y}%%;  \n  B\n',
  },
  {
    name: "agentflow: a directive and a semicolon that the split line reads after a connector name",
    input: 'agentflow-beta TB\nA[style:#x]; connector I "" J %%{y}%%;  \nB\n',
    output:
      'agentflow-beta TB\n  A["style:#x"]\n  connector I "" J %%{y}%%\n  B\n',
  },
  {
    name: "agentflow: a directive and a semicolon that the split line reads after a flow name",
    input: 'agentflow-beta TB\nA[style:#x]; flow I "" J %%{y}%%;  \nA\nend\n',
    output:
      'agentflow-beta TB\n  A["style:#x"]\n  flow I "" J %%{y}%%\n    A\n  end\n',
  },
  {
    name: "agentflow: a semicolon that the split line reads after a name of several parts",
    input: 'agentflow-beta TB\nA[style:#x]; connector I "" J;  \nB\n',
    output: 'agentflow-beta TB\n  A["style:#x"]\n  connector I "" J\n  B\n',
  },
  {
    name: "agentflow: a semicolon that the split line reads after a name that ends in an empty string",
    input: 'agentflow-beta TB\nA[style:#x]; connector I "";  \nB\n',
    output: 'agentflow-beta TB\n  A["style:#x"]\n  connector I ""\n  B\n',
  },
  {
    name: "agentflow: a semicolon that the split line reads after a quoted name",
    input: 'agentflow-beta TB\nA[style:#x]; connector "s";  \nB\n',
    output: 'agentflow-beta TB\n  A["style:#x"]\n  connector s\n  B\n',
  },
  {
    name: "agentflow: a blank connector name before a semicolon that a spaced style makes read",
    input: "agentflow-beta TB\nstyle A x:#z,y:z;A-->click;connector ;  \nB\n",
    output:
      "agentflow-beta TB\n  style A x: #z, y: z;A --> click;connector   \n  B\n",
  },
  {
    name: "agentflow: a blank connector name of spaces before a semicolon that a spaced style makes read",
    input:
      "agentflow-beta TB\nstyle A x:#z,y:z;A-->click;connector    ;  \nB\n",
    output:
      "agentflow-beta TB\n  style A x: #z, y: z;A --> click;connector      \n  B\n",
  },
  {
    name: "agentflow: a connector name of several parts before a semicolon that a spaced style makes read",
    input:
      'agentflow-beta TB\nstyle A fill:#abc,stroke:red; A-->click; connector I "" x%%{d}%%;  \nB\n',
    output:
      'agentflow-beta TB\n  style A fill: #abc, stroke: red; A --> click; connector I "" x%%{d}%%\n  B\n',
  },
  {
    name: "agentflow: a connector keyword before a dropped semicolon",
    input: "agentflow-beta TB\nA[style:#x];connector;  \nB\n",
    output: 'agentflow-beta TB\n  A["style:#x"]\n  connector  \n  B\n',
  },
  {
    name: "agentflow: spaces after a directive that holds U+2028 before a connector",
    input:
      'agentflow-beta TB\nA-->click;style A fill: red;B:[#z];%%{x\u2028}%%connector "";  \n',
    output:
      'agentflow-beta TB\n  A-->click;style A fill: red;B:[#z];%%{x\u2028}%%connector ""; \n',
  },
  {
    name: "agentflow: styles before a flow heading on a line printed as written",
    input: "agentflow-beta TB\nclassDef c fill:#abc\u00a0; flow F;  \nB\nend\n",
    output:
      "agentflow-beta TB\n  classDef c fill:#abc\u00a0; flow F;\n    B\n  end\n",
  },
  {
    name: "agentflow: a blank connector name before a dropped semicolon and a comment",
    input: "agentflow-beta TB\nconnector \u00a0  ;%% c\nB\n",
    output: "agentflow-beta TB\n  connector \u00a0 %% c\n  B\n",
  },
  {
    name: "agentflow: a blank connector name before two semicolons",
    input:
      'agentflow-beta TB\nA-->click;classDef k fill: red;style A fill: red;B:[#z];connector "";;  \nB\n',
    output:
      'agentflow-beta TB\n  A --> click;classDef k fill: red;style A fill: red;B:[#z];connector "";; \n  B\n',
  },
  {
    name: "agentflow: U+2029 before a dropped semicolon and a comment",
    input: 'agentflow-beta TB\nA["style:#x"]-->\u2029B; %% c\n',
    output: 'agentflow-beta TB\n  A["style:#x"] --> B %% c\n',
  },
  {
    name: "agentflow: an entity-shaped connector name before a semicolon on a joined line",
    input:
      "agentflow-beta TB\nstyle A fill: #abc, stroke: red; A --> click;connector x#f00 ;\nB\n",
    output:
      "agentflow-beta TB\n  style A fill: #abc, stroke: red; A --> click;connector x#f00 ;\n  B\n",
  },
  {
    name: "agentflow: a flow name whose directive splits an entity before an ignored semicolon",
    input:
      "agentflow-beta TB\nstyle A fill:#abc,stroke:red; A-->click; flow x%%{d}%%#f00 ;  \nB\nend\n",
    output:
      "agentflow-beta TB\n  style A fill:#abc,stroke:red; A --> click; flow x%%{d}%%#f00;\n    B\n  end\n",
  },
  {
    name: "agentflow: a name that starts with a string and holds a directive before an ignored semicolon on a spaced line",
    input:
      'agentflow-beta TB\nstyle A fill:#abc,stroke:red; A-->click; connector "q" x%%{d}%%;  \nB\n',
    output:
      'agentflow-beta TB\n  style A fill: #abc, stroke: red; A --> click; connector "q" x%%{d}%%\n  B\n',
  },
  {
    name: "agentflow: a kept ignored semicolon after a directive and end",
    input:
      "agentflow-beta TB\nA[style:#x]-->click; connector I %%{x}%% end  ;  \nB\n",
    output:
      "agentflow-beta TB\n  A[style:#x] --> click; connector I %%{x}%% end;\n  B\n",
  },
  {
    name: "agentflow: a directive before a name and an ignored semicolon on a spaced line",
    input:
      "agentflow-beta TB\nstyle A fill:#abc,stroke:red; A-->click; connector %%{d}%%x;  \nB\n",
    output:
      "agentflow-beta TB\n  style A fill: #abc, stroke: red; A --> click; connector %%{d}%%x;\n  B\n",
  },
  {
    name: "agentflow: a quoted name, a directive, a semicolon and a comment",
    input: 'agentflow-beta TB\nconnector "x" %%{x}%%  ;%% c\nB\n',
    output: "agentflow-beta TB\n  connector x %%{x}%% %% c\n  B\n",
  },
  {
    name: "agentflow: a quoted name, a directive and a semicolon at line end",
    input: 'agentflow-beta TB\nconnector "x" %%{x}%%  ;\nB\n',
    output: "agentflow-beta TB\n  connector x %%{x}%%\n  B\n",
  },
  {
    name: "agentflow: end and a directive in a name of several parts",
    input: 'agentflow-beta TB\nconnector I "" end %%{x}%%  ;%% c\nB\n',
    output: 'agentflow-beta TB\n  connector I "" end %%{x}%% %% c\n  B\n',
  },
  {
    name: "agentflow: a quoted name, a directive and a space at line end",
    input: 'agentflow-beta TB\nconnector "x" %%{x}%% \nB\n',
    output: "agentflow-beta TB\n  connector x %%{x}%%\n  B\n",
  },
  {
    name: "agentflow: a quoted name, a directive and a tab at line end",
    input: 'agentflow-beta TB\nconnector "x" %%{x}%%\t\nB\n',
    output: "agentflow-beta TB\n  connector x %%{x}%%\n  B\n",
  },
  {
    name: "agentflow: a quoted name, a directive and spaces at the end of the text",
    input: 'agentflow-beta TB\nconnector "x" %%{x}%%  ',
    output: "agentflow-beta TB\n  connector x %%{x}%%\n",
  },
  {
    name: "agentflow: a quoted name and a directive before a title",
    input: 'agentflow-beta TB\nflow "x" %%{x}%%  ["T"]\n  A\nend\n',
    output: 'agentflow-beta TB\n  flow x %%{x}%% ["T"]\n    A\n  end\n',
  },
  {
    name: "agentflow: a quoted name and a directive before a data block",
    input: 'agentflow-beta TB\nflow "x" %%{x}%%  @{ icon: "a" }\n  A\nend\n',
    output:
      'agentflow-beta TB\n  flow x %%{x}%% @{ icon: "a" }\n    A\n  end\n',
  },
  {
    name: "agentflow: a quoted name and a directive before a semicolon that stays",
    input: 'agentflow-beta TB\nconnector "x" %%{x}%%  ; %% style:#x;\nB\n',
    output: "agentflow-beta TB\n  connector x %%{x}%% ; %% style:#x;\n  B\n",
  },
  {
    name: "agentflow: a quoted name, a directive and a no-break space",
    input: 'agentflow-beta TB\nconnector "x" %%{x}%%\u00a0\nB\n',
    output: 'agentflow-beta TB\n  connector "x" %%{x}%%\u00a0\n  B\n',
  },
  {
    name: "agentflow: a quoted name, a directive and U+2028",
    input: 'agentflow-beta TB\nconnector "x" %%{x}%%\u2028\nB\n',
    output: 'agentflow-beta TB\n  connector "x" %%{x}%%\u2028\n  B\n',
  },
  {
    name: "agentflow: a quoted name, a directive and a no-break space before a title",
    input: 'agentflow-beta TB\nconnector "x" %%{x}%%\u00a0["T"]\n',
    output: 'agentflow-beta TB\n  connector x %%{x}%% ["T"]\n',
  },
  {
    name: "agentflow: a quoted name, a directive and a no-break space before a data block",
    input:
      'agentflow-beta TB\nflow "x" %%{x}%%\u00a0@{ icon: "a" }\n  A\nend\n',
    output:
      'agentflow-beta TB\n  flow x %%{x}%% @{ icon: "a" }\n    A\n  end\n',
  },
  {
    name: "agentflow: a quoted name, a directive and U+2028 before a title",
    input: 'agentflow-beta TB\nconnector "x" %%{x}%%\u2028["T"]\n',
    output: 'agentflow-beta TB\n  connector x %%{x}%% ["T"]\n',
  },
  {
    name: "agentflow: a quoted name, a directive and U+2028 before a data block",
    input: 'agentflow-beta TB\nconnector "x" %%{x}%%\u2028@{ icon: "a" }\n',
    output: 'agentflow-beta TB\n  connector x %%{x}%%\u2028@{ icon: "a" }\n',
  },
  {
    name: "agentflow: a quoted name, a no-break space and a directive before a title",
    input: 'agentflow-beta TB\nconnector "x"\u00a0%%{x}%% ["T"]\n',
    output: 'agentflow-beta TB\n  connector "x"\u00a0%%{x}%% ["T"]\n',
  },
  {
    name: "agentflow: a quoted name, a directive, a no-break space and a directive before a title",
    input: 'agentflow-beta TB\nconnector "x" %%{x}%%\u00a0%%{y}%%["T"]\n',
    output: 'agentflow-beta TB\n  connector x %%{x}%% %%{y}%%["T"]\n',
  },
  {
    name: "agentflow: a quoted name, a directive, a no-break space and a directive before a data block",
    input:
      'agentflow-beta TB\nconnector "x" %%{x}%%\u00a0%%{y}%%@{ icon: "a" }\n',
    output: 'agentflow-beta TB\n  connector x %%{x}%% %%{y}%%@{ icon: "a" }\n',
  },
  {
    name: "agentflow: a quoted name, a directive, U+2028 and a directive before a title",
    input: 'agentflow-beta TB\nconnector "x" %%{x}%%\u2028%%{y}%%["T"]\n',
    output: 'agentflow-beta TB\n  connector x %%{x}%%\u2028%%{y}%%["T"]\n',
  },
  {
    name: "agentflow: a quoted name, a no-break space and a directive touching a title",
    input: 'agentflow-beta TB\nconnector "x"\u00a0%%{x}%%["T"]\n',
    output: 'agentflow-beta TB\n  connector x %%{x}%%["T"]\n',
  },
  {
    name: "agentflow: a quoted name, a directive, a no-break space and a directive apart from a title",
    input: 'agentflow-beta TB\nconnector "x" %%{x}%%\u00a0%%{y}%% ["T"]\n',
    output: 'agentflow-beta TB\n  connector "x" %%{x}%%\u00a0%%{y}%% ["T"]\n',
  },
  {
    name: "agentflow: a directive before end and a spaced comment",
    input: "agentflow-beta TB\nconnector %%{x}%%end %% c\nB\n",
    output: "agentflow-beta TB\n  connector %%{x}%%end%% c\n  B\n",
  },
  {
    name: "agentflow: a directive before end touching a semicolon",
    input: "agentflow-beta TB\nconnector %%{x}%%end;%% c\nB\n",
    output: "agentflow-beta TB\n  connector %%{x}%%end%% c\n  B\n",
  },
  {
    name: "agentflow: two directives before end and a semicolon",
    input: "agentflow-beta TB\nconnector %%{x}%% %%{y}%% end  ;%% c\nB\n",
    output: "agentflow-beta TB\n  connector %%{x}%% %%{y}%%end%% c\n  B\n",
  },
  {
    name: "agentflow: a directive before a flow named end",
    input: "agentflow-beta TB\nflow %%{x}%% end  ;%% c\n  A\nend\n",
    output: "agentflow-beta TB\n  flow %%{x}%%end%% c\n    A\n  end\n",
  },
  {
    name: "agentflow: a directive before a connector named global",
    input: "agentflow-beta TB\nconnector %%{x}%% global  ;%% c\nB\n",
    output: "agentflow-beta TB\n  connector %%{x}%%global%% c\n  B\n",
  },
  {
    name: "agentflow: directives on both sides of end before a comment",
    input: "agentflow-beta TB\nconnector %%{x}%%end%%{y}%%%% c\nB\n",
    output: "agentflow-beta TB\n  connector %%{x}%%end%%{y}%%%% c\n  B\n",
  },
  {
    name: "agentflow: a quoted connector name before an unclosed directive",
    input: 'agentflow-beta TB\nconnector "x" %%{y \nB\n',
    output: "agentflow-beta TB\n  connector x %%{y \nB\n",
  },
  {
    name: "agentflow: spaces and a tab before an unclosed directive at the end of the text",
    input: "agentflow-beta TB\nconnector X \t %%{z",
    output: "agentflow-beta TB\n  connector X \t %%{z\n",
  },
  {
    name: "agentflow: a flow name before an unclosed directive that holds a semicolon",
    input: 'agentflow-beta TB\nflow "x"  %%{x: y;A\nend\n',
    output: 'agentflow-beta TB\n  flow "x"  %%{x: y;A\n  end\n',
  },
  {
    name: "agentflow: a name of two words before an unclosed directive",
    input: "agentflow-beta TB\nconnector I J  %%{y\nB\n",
    output: "agentflow-beta TB\n  connector I J  %%{y\nB\n",
  },
  {
    name: "agentflow: a closed and an unclosed directive after a name",
    input: "agentflow-beta TB\nconnector X  %%{a}%%%%{z",
    output: "agentflow-beta TB\n  connector X  %%{a}%%%%{z\n",
  },
  {
    name: "agentflow: a quoted name between a closed and an unclosed directive",
    input: 'agentflow-beta TB\nconnector %%{a}%%"x" %%{z',
    output: "agentflow-beta TB\n  connector %%{a}%%x %%{z\n",
  },
  {
    name: "agentflow: an unclosed directive with a word argument after a name at the end of the text",
    input: "agentflow-beta TB\nconnector X  %%{x: w  ",
    output: "agentflow-beta TB\n  connector X  %%{x: w\n",
  },
  {
    name: "agentflow: an ignored semicolon before an unclosed directive after a name",
    input: "agentflow-beta TB\nconnector style:#x end ;%%{z",
    output: "agentflow-beta TB\n  connector style:#x end;%%{z\n",
  },
  {
    name: "agentflow: a comment touching the semicolon after a directive and end",
    input: "agentflow-beta TB\nconnector I %%{x}%% end;%% c\nB\n",
    output: "agentflow-beta TB\n  connector I %%{x}%% end%% c\n  B\n",
  },
  {
    name: "agentflow: spaces after the semicolon after a directive and end",
    input: "agentflow-beta TB\nconnector I %%{x}%% end;  %% c\nB\n",
    output: "agentflow-beta TB\n  connector I %%{x}%% end%% c\n  B\n",
  },
  {
    name: "agentflow: a tab before two semicolons after a directive and end",
    input: "agentflow-beta TB\nconnector I %%{x}%% end\t;;%% c",
    output: "agentflow-beta TB\n  connector I %%{x}%% end%% c\n",
  },
  {
    name: "agentflow: an unclosed directive before end in a name of one part",
    input: "agentflow-beta TB\nconnector I %%{x: a end  ;%% c\nB\n",
    output: "agentflow-beta TB\n  connector I %%{x: a end  %% c\n  B\n",
  },
  {
    name: "agentflow: an unclosed directive before end in a name of several parts",
    input: 'agentflow-beta TB\nconnector I "" %%{x: a end  ;%% c\nB\n',
    output: 'agentflow-beta TB\n  connector I "" %%{x: a end  %% c\n  B\n',
  },
  {
    name: "agentflow: a directive and end before an empty statement in a flow",
    input:
      'agentflow-beta TB\nflow F\nconnector I %%{x}%% end  ;;%% c\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow F\n    connector I %%{x}%% end\n    ; %% c\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: spaces around the semicolon after a directive and end",
    input: "agentflow-beta TB\nconnector I %%{x}%% end  ;  %% c\nB\n",
    output: "agentflow-beta TB\n  connector I %%{x}%% end%% c\n  B\n",
  },
  {
    name: "agentflow: a directive touching end in a name of several parts",
    input: 'agentflow-beta TB\nconnector I "" %%{x}%%end  ;%% c\nB\n',
    output: 'agentflow-beta TB\n  connector I "" %%{x}%%end%% c\n  B\n',
  },
  {
    name: "agentflow: a comment touching end that a directive touches in a name of several parts",
    input: 'agentflow-beta TB\nconnector I "" %%{x}%%end%% c\nB\n',
    output: 'agentflow-beta TB\n  connector I "" %%{x}%%end%% c\n  B\n',
  },
  {
    name: "agentflow: a number between a directive and end",
    input: "agentflow-beta TB\nconnector I %%{x}%%9end  ;%% c\nB\n",
    output: "agentflow-beta TB\n  connector I %%{x}%%9end%% c\n  B\n",
  },
  {
    name: "agentflow: an unclosed directive joins end to a connector id",
    input: "agentflow-beta TB\nconnector I%%{x: a end;%% c\nB\n",
    output: "agentflow-beta TB\n  connector I%%{x: a end %% c\n  B\n",
  },
  {
    name: "agentflow: a directive over two lines before an unclosed directive after a name",
    input: "agentflow-beta TB\nconnector X  %%{a\n  }%%%%{y\nB\n",
    output: "agentflow-beta TB\n  connector X  %%{a\n  }%%%%{y\nB\n",
  },
  {
    name: "agentflow: a tab before an unclosed directive on a line that ends with CRLF",
    input: "agentflow-beta TB\nconnector X\t%%{y\r\nB\r\n",
    output: "agentflow-beta TB\n  connector X\t%%{y\nB\n",
  },
  {
    name: "agentflow: U+2028 before the spaces before an unclosed directive after a name",
    input: "agentflow-beta TB\nconnector X\u2028  %%{y\nB\n",
    output: "agentflow-beta TB\n  connector X\u2028  %%{y\nB\n",
  },
  {
    name: "agentflow: an empty string in a name before an unclosed directive",
    input: 'agentflow-beta TB\nconnector X ""  %%{y\nB\n',
    output: 'agentflow-beta TB\n  connector X ""  %%{y\nB\n',
  },
  {
    name: "agentflow: CRLF after a comment that follows a directive and end",
    input: "agentflow-beta TB\nconnector I %%{x}%% end  ;%% c\r\nB\r\n",
    output: "agentflow-beta TB\n  connector I %%{x}%% end%% c\n  B\n",
  },
  {
    name: "agentflow: a no-break space before the semicolon after a directive and end",
    input: "agentflow-beta TB\nconnector I %%{x}%% end\u00a0 ;%% c\nB\n",
    output: "agentflow-beta TB\n  connector I %%{x}%% end\u00a0 %% c\n  B\n",
  },
  {
    name: "agentflow: spaces after end in a name of several parts",
    input: 'agentflow-beta TB\nconnector "" I end  %% c\nB\n',
    output: 'agentflow-beta TB\n  connector "" I end%% c\n  B\n',
  },
  {
    name: "agentflow: spaces around a semicolon after end in a name of several parts",
    input: 'agentflow-beta TB\nconnector "" I end  ;  %% c\nB\n',
    output: 'agentflow-beta TB\n  connector "" I end%% c\n  B\n',
  },
  {
    name: "agentflow: a semicolon after global in a flow name of several parts",
    input: 'agentflow-beta TB\nflow "" I global  ;%% c\n  A\nend\n',
    output: 'agentflow-beta TB\n  flow "" I global%% c\n    A\n  end\n',
  },
  {
    name: "agentflow: a no-break space before the semicolon after end",
    input: "agentflow-beta TB\nconnector I end\u00a0;%% c\nB\n",
    output: "agentflow-beta TB\n  connector I end\u00a0 %% c\n  B\n",
  },
  {
    name: "agentflow: a no-break space before the semicolon after end in a name of several parts",
    input: 'agentflow-beta TB\nconnector "" I end\u00a0;%% c\nB\n',
    output: 'agentflow-beta TB\n  connector "" I end\u00a0 %% c\n  B\n',
  },
  {
    name: "agentflow: a directive between I and end, a semicolon and a comment",
    input: "agentflow-beta TB\nconnector I %%{x}%% end  ;%% c\nB\n",
    output: "agentflow-beta TB\n  connector I %%{x}%% end%% c\n  B\n",
  },
  {
    name: "agentflow: a directive between I and global in a flow name",
    input: "agentflow-beta TB\nflow I %%{x}%% global  ;%% c\n  A\nend\n",
    output: "agentflow-beta TB\n  flow I %%{x}%% global%% c\n    A\n  end\n",
  },
  {
    name: "agentflow: an empty string and a directive before end in a name",
    input: 'agentflow-beta TB\nconnector I "" %%{x}%% end  ;%% c\nB\n',
    output: 'agentflow-beta TB\n  connector I "" %%{x}%% end%% c\n  B\n',
  },
  {
    name: "agentflow: a directive before end after click and U+00A0",
    input:
      'agentflow-beta TB\nconnector click ""\n\u00a0%%{x}%% end  ;%% c\nB\n',
    output:
      'agentflow-beta TB\n  connector click ""\n\u00a0%%{x}%% end%% c\n  B\n',
  },
  {
    name: "agentflow: a semicolon at line end after a directive and end",
    input: "agentflow-beta TB\nconnector I %%{x}%% end  ;\nB\n",
    output: "agentflow-beta TB\n  connector I %%{x}%% end\n  B\n",
  },
  {
    name: "agentflow: spaces after a directive and end without a semicolon",
    input: "agentflow-beta TB\nconnector I %%{x}%% end  %% c\nB\n",
    output: "agentflow-beta TB\n  connector I %%{x}%% end%% c\n  B\n",
  },
  {
    name: "agentflow: a directive before end and a semicolon that stays",
    input: "agentflow-beta TB\nconnector I %%{x}%% end ; %% style:#x;\nB\n",
    output: "agentflow-beta TB\n  connector I %%{x}%% end; %% style:#x;\n  B\n",
  },
  {
    name: "agentflow: a directive before end and a semicolon that the line rule ignores",
    input: "agentflow-beta TB\nconnector style:#%%{x}%% end; %% c\nB\n",
    output: "agentflow-beta TB\n  connector style:#%%{x}%% end;%% c\n  B\n",
  },
  {
    name: "agentflow: a directive touching end and a semicolon",
    input: "agentflow-beta TB\nconnector I %%{x}%%end ;  %% c\nB\n",
    output: "agentflow-beta TB\n  connector I %%{x}%%end%% c\n  B\n",
  },
  {
    name: "agentflow: spaces after end that a directive touches",
    input: "agentflow-beta TB\nconnector I %%{x}%%end  %% c\nB\n",
    output: "agentflow-beta TB\n  connector I %%{x}%%end%% c\n  B\n",
  },
  {
    name: "agentflow: a comment touching end that a directive touches",
    input: "agentflow-beta TB\nconnector I %%{x}%%end%% c\nB\n",
    output: "agentflow-beta TB\n  connector I %%{x}%%end%% c\n  B\n",
  },
  {
    name: "agentflow: a semicolon at line end after end that a directive touches",
    input: "agentflow-beta TB\nconnector I %%{x}%%end  ;\nB\n",
    output: "agentflow-beta TB\n  connector I %%{x}%%end\n  B\n",
  },
  {
    name: "agentflow: a directive before end and a semicolon before a directive",
    input: "agentflow-beta TB\nconnector I %%{x}%% end ; %%{y}%%\nB\n",
    output: "agentflow-beta TB\n  connector I %%{x}%% end %%{y}%%\n  B\n",
  },
  {
    name: "agentflow: U+00A0 after a click id, then a directive",
    input: 'agentflow-beta TB\nconnector click ""\n\u00a0;%%{x}%%\nB\n',
    output: 'agentflow-beta TB\n  connector click ""\n ;%%{x}%%\n  B\n',
  },
  {
    name: "agentflow: U+00A0 after a click id, other text too",
    input: 'agentflow-beta TB\nconnector I click ""\n\u00a0;\nB\n',
    output: 'agentflow-beta TB\n  connector I click ""\n\n  B\n',
  },
  {
    name: "agentflow: U+2028 inside the brackets of a flow title",
    input: "agentflow-beta TB\nflow F[ T\u2028]\nA\nend\n",
    output: 'agentflow-beta TB\n  flow F["T"]\n    A\n  end\n',
  },
  {
    name: "agentflow: U+2029 inside the brackets of a flow title",
    input: "agentflow-beta TB\nflow F[ T\u2029]\nA\nend\n",
    output: 'agentflow-beta TB\n  flow F["T"]\n    A\n  end\n',
  },
  {
    name: "agentflow: U+2028 between the parentheses of a blank callback",
    input: 'agentflow-beta TB\nA\nclick A call f(\u2028) "t"\n',
    output: 'agentflow-beta TB\n  A\n  click A call f() "t"\n',
  },
  {
    name: "agentflow: U+2029 between the parentheses of a blank callback",
    input: 'agentflow-beta TB\nA\nclick A call f(\u2029) "t"\n',
    output: 'agentflow-beta TB\n  A\n  click A call f() "t"\n',
  },
  {
    name: "agentflow: U+2028 after an erased click statement, then a line of only a directive",
    input:
      'agentflow-beta TB\nA\nclick A href click "/u"\u2028\n%%{init: {}}%%\nB\n',
    output:
      'agentflow-beta TB\n  A\n  click A href click "/u"\n%%{init: {}}%%\n  B\n',
  },
  {
    name: "agentflow: U+2029 after an erased click statement, then a line of only a directive",
    input:
      'agentflow-beta TB\nA\nclick A href click "/u"\u2029\n%%{init: {}}%%\nB\n',
    output:
      'agentflow-beta TB\n  A\n  click A href click "/u"\n%%{init: {}}%%\n  B\n',
  },
  {
    name: "agentflow: U+2028 between an erased click statement and a directive",
    input:
      'agentflow-beta TB\nA\nclick A href click "/u"\u2028%%{init: {}}%%\nB\n',
    output:
      'agentflow-beta TB\n  A\n  click A href click "/u" %%{init: {}}%%\n  B\n',
  },
  {
    name: "agentflow: U+2029 between an erased click statement and a directive",
    input:
      'agentflow-beta TB\nA\nclick A href click "/u"\u2029%%{init: {}}%%\nB\n',
    output:
      'agentflow-beta TB\n  A\n  click A href click "/u" %%{init: {}}%%\n  B\n',
  },
  {
    name: "agentflow: U+2028 between an erased click statement and a directive, then a line of only a directive",
    input:
      'agentflow-beta TB\nA\nclick A href click "/u"\u2028%%{init: {}}%%\n%%{init: {}}%%\nB\n',
    output:
      'agentflow-beta TB\n  A\n  click A href click "/u" %%{init: {}}%%\n  %%{init: {}}%%\n  B\n',
  },
  {
    name: "agentflow: U+2029 between an erased click statement and a directive, then a line of only a directive",
    input:
      'agentflow-beta TB\nA\nclick A href click "/u"\u2029%%{init: {}}%%\n%%{init: {}}%%\nB\n',
    output:
      'agentflow-beta TB\n  A\n  click A href click "/u" %%{init: {}}%%\n  %%{init: {}}%%\n  B\n',
  },
  {
    name: "agentflow: a CRLF line of only a directive after an erased click statement",
    input:
      'agentflow-beta TB\r\nA\r\nclick A href click "/u"\r\n%%{init: {}}%%\r\nB\r\n',
    output:
      'agentflow-beta TB\n  A\n  click A href click "/u"\n%%{init: {}}%%\n  B\n',
  },
  {
    name: "agentflow: a CRLF empty line, then a line of only a directive, after an erased click statement",
    input:
      'agentflow-beta TB\r\nA\r\nclick A href click "/u"\r\n\r\n%%{init: {}}%%\r\nB\r\n',
    output:
      'agentflow-beta TB\n  A\n  click A href click "/u"\n\n  %%{init: {}}%%\n  B\n',
  },
  {
    name: "agentflow: a no-break space at the end of an erased click statement, then a line of only a directive",
    input:
      'agentflow-beta TB\nA\nclick A href click "/u"\u00a0\n%%{init: {}}%%\nB\n',
    output:
      'agentflow-beta TB\n  A\n  click A href click "/u"\n%%{init: {}}%%\n  B\n',
  },
  {
    name: "agentflow: a no-break space between an erased click statement and a directive, then a line of only a directive",
    input:
      'agentflow-beta TB\nA\nclick A href click "/u"\u00a0%%{init: {}}%%\n%%{init: {}}%%\nB\n',
    output:
      'agentflow-beta TB\n  A\n  click A href click "/u" %%{init: {}}%%\n  %%{init: {}}%%\n  B\n',
  },
  {
    name: "agentflow: a no-break space at the end of an erased click statement, then a statement",
    input: 'agentflow-beta TB\nA\nB\nclick A href click "/u"\u00a0\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\u00a0\n  B\n',
  },
  {
    name: "agentflow: a form feed at the end of an erased click statement, then a statement",
    input: 'agentflow-beta TB\nA\nB\nclick A href click "/u"\f\nB\n',
    output: 'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\f\n  B\n',
  },
  {
    name: "agentflow: U+2028 at the end of an erased click statement, then a statement",
    input: 'agentflow-beta TB\nA\nB\nclick A href click "/u"\u2028\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\u2028\n  B\n',
  },
  {
    name: "agentflow: U+2029 at the end of an erased click statement, then a statement",
    input: 'agentflow-beta TB\nA\nB\nclick A href click "/u"\u2029\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\u2029\n  B\n',
  },
  {
    name: "agentflow: a no-break space at the end of an erased click statement before the end of a flow",
    input: 'agentflow-beta TB\nflow F\nA\nclick A href click "/u"\u00a0\nend\n',
    output:
      'agentflow-beta TB\n  flow F\n    A\n    click A href click "/u"\u00a0\n  end\n',
  },
  {
    name: "agentflow: a CRLF after the space at the end of an erased click statement, then a statement",
    input: 'agentflow-beta TB\r\nA\r\nB\r\nclick A href click "/u" \r\nB\r\n',
    output: 'agentflow-beta TB\n  A\n  B\n  click A href click "/u" \n  B\n',
  },
  {
    name: "agentflow: a CRLF line of only a `;` after an erased click statement, then a statement",
    input:
      'agentflow-beta TB\r\nA\r\nB\r\nclick A href click "/u"\r\n;\r\nB\r\n',
    output: 'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\n;\n  B\n',
  },
  {
    name: "agentflow: a no-break space at the end of an erased click statement, then a line of only a `;`, then a statement",
    input: 'agentflow-beta TB\nA\nB\nclick A href click "/u"\u00a0\n;\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\u00a0\n  B\n',
  },
  {
    name: "agentflow: a CRLF after a space and a `;` at the end of an erased click statement, then a statement",
    input: 'agentflow-beta TB\r\nA\r\nB\r\nclick A href click "/u" ;\r\nB\r\n',
    output: 'agentflow-beta TB\n  A\n  B\n  click A href click "/u" \n  B\n',
  },
  {
    name: "agentflow: U+2028 after a space and a `;` of an erased click statement, then a statement",
    input: 'agentflow-beta TB\nA\nB\nclick A href click "/u" ;\u2028B\n',
    output: 'agentflow-beta TB\n  A\n  B\n  click A href click "/u" \n  B\n',
  },
  {
    name: "agentflow: a no-break space before a `;` after an erased click statement, then a statement",
    input: 'agentflow-beta TB\nA\nB\nclick A href click "/u"\u00a0;B\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\u00a0\n  B\n',
  },
  {
    name: "agentflow: a CRLF line of a `;` and a statement after an erased click statement",
    input: 'agentflow-beta TB\r\nA\r\nB\r\nclick A href click "/u"\r\n;B\r\n',
    output: 'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\n;\n  B\n',
  },
  {
    name: "agentflow: U+2028 after a `;` on the line after an erased click statement, then a statement",
    input: 'agentflow-beta TB\nA\nB\nclick A href click "/u"\n;\u2028B\n',
    output: 'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\n;\n  B\n',
  },
  {
    name: "agentflow: a no-break space after a `;` on the line after an erased click statement, then a statement",
    input: 'agentflow-beta TB\nA\nB\nclick A href click "/u"\n;\u00a0B\n',
    output: 'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\n;\n  B\n',
  },
  {
    name: "agentflow: a CRLF line of a `;` and the end of a flow after an erased click statement",
    input:
      'agentflow-beta TB\r\nflow F\r\nA\r\nclick A href click "/u"\r\n;end\r\n',
    output:
      'agentflow-beta TB\n  flow F\n    A\n    click A href click "/u"\n;\n  end\n',
  },
  {
    name: "agentflow: a CRLF empty line after an erased click statement, before the end of a flow",
    input:
      'agentflow-beta TB\r\nflow F\r\nA\r\nclick A href click "/u"\r\n\r\nend\r\n',
    output:
      'agentflow-beta TB\n  flow F\n    A\n    click A href click "/u"\n\n  end\n',
  },
  {
    name: "agentflow: a no-break space at the end of an erased click statement, then an empty line, before the end of a flow",
    input:
      'agentflow-beta TB\nflow F\nA\nclick A href click "/u"\u00a0\n\nend\n',
    output:
      'agentflow-beta TB\n  flow F\n    A\n    click A href click "/u"\u00a0\n  end\n',
  },
  {
    name: "agentflow: U+2028 between two directives on the line after an erased click statement that ends with a space",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u" \n%%{init: {}}%%\u2028%%{init: {}}%%\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u" \n  %%{init: {}}%% %%{init: {}}%%\n  B\n',
  },
  {
    name: "agentflow: U+2028 before a `;` after an erased click statement, then a statement",
    input: 'agentflow-beta TB\nA\nB\nclick A href click "/u"\u2028;B\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\u2028\n  B\n',
  },
  {
    name: "agentflow: U+2028 at the end of an erased click statement, then an empty line, then a statement",
    input: 'agentflow-beta TB\nA\nB\nclick A href click "/u"\u2028\n\nB\n',
    output: 'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\n\n  B\n',
  },
  {
    name: "agentflow: U+2028 at the end of an erased click statement, then a comment line",
    input: 'agentflow-beta TB\nA\nB\nclick A href click "/u"\u2028\n%% c\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\n  %% c\n  B\n',
  },
  {
    name: "agentflow: U+2028 at the end of an erased click statement, then a line of only an empty description block",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u"\u2028\naccDescr {}\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\naccDescr {}\n  B\n',
  },
  {
    name: "agentflow: U+2028 at the end of an erased click statement at the end of the text",
    input: 'agentflow-beta TB\nA\nB\nclick A href click "/u"\u2028\n',
    output: 'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\n',
  },
  {
    name: "agentflow: a space at the end of an erased click statement, then an empty line, then directives with whitespace between them at the end of the text without a final newline",
    input:
      'agentflow-beta TB\nA\nclick A href click "/u" \n\n%%{init: {}}%% %%{init: {}}%%',
    output:
      'agentflow-beta TB\n  A\n  click A href click "/u"\n\n  %%{init: {}}%% %%{init: {}}%%\n',
  },
  {
    name: "agentflow: a tab between two directives on the line after an erased click statement that ends with a space",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u" \n%%{init: {}}%%\t%%{init: {}}%%\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u" \n  %%{init: {}}%% %%{init: {}}%%\n  B\n',
  },
  {
    name: "agentflow: eol-crlf",
    input: 'agentflow-beta TB\r\nA["a\r\n b"]\r\n',
    output: 'agentflow-beta TB\n  A["a\n b"]\n',
  },
  {
    name: "agentflow: size-bom-grow-unsafe",
    input:
      '\ufeffagentflow-beta TB\nA["before\n%% x commen comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment commen\nafter"]\n',
    output:
      '\ufeffagentflow-beta TB\nA["before\n%% x commen comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment comment commen\nafter"]\n',
  },
  {
    name: "agentflow: empty-string-before-name-ls-flow",
    input: 'agentflow-beta TB\nflow F click ""\u2028B\nA\nend',
    output: 'agentflow-beta TB\n  flow F click ""\u2028B\n    A\n  end\n',
  },
  {
    name: "agentflow: empty-string-before-name-ls-connector",
    input: 'agentflow-beta TB\nconnector F click ""\u2028B\nA',
    output: 'agentflow-beta TB\n  connector F click ""\u2028B\n  A\n',
  },
  {
    name: "agentflow: U+2028 between a flow name and its title",
    input: "agentflow-beta TB\nflow F\u2028[T]\nA\nend",
    output: 'agentflow-beta TB\n  flow F["T"]\n    A\n  end\n',
  },
  {
    name: "agentflow: U+2028 before a flow title with an entity",
    input: "agentflow-beta TB\nflow style:\u2028[#x;]\nA\nend\n",
    output: "agentflow-beta TB\n  flow style:\u2028[#x;]\n    A\n  end\n",
  },
  {
    name: "agentflow: a comment and U+2028 between a flow name and its title",
    input: "agentflow-beta TB\nflow F %% c\u2028 [T]\nA\nend",
    output: "agentflow-beta TB\n  flow F %% c\u2028 [T]\n    A\n  end\n",
  },
  {
    name: "agentflow: U+2028 after the flow word",
    input: "agentflow-beta TB\nflow \u2028 F\nA\nend",
    output: "agentflow-beta TB\n  flow F\n    A\n  end\n",
  },
  {
    name: "agentflow: U+2029 after the connector word",
    input: "agentflow-beta TB\nconnector  \u2029F",
    output: "agentflow-beta TB\n  connector F\n",
  },
  {
    name: "agentflow: U+2029 between a connector name and its title",
    input: "agentflow-beta TB\nconnector G \u2029[T]",
    output: 'agentflow-beta TB\n  connector G["T"]\n',
  },
  {
    name: "agentflow: U+2028 between the header keyword and its direction",
    input: "agentflow-beta\u2028<\nA",
    output: "agentflow-beta RL\n  A\n",
  },
  {
    name: "agentflow: U+2028 in the name of a flow in quotes",
    input: 'agentflow-beta TB\nflow "A\u2028B"\nA\nend\n',
    output: 'agentflow-beta TB\n  flow "A\u2028B"\n    A\n  end\n',
  },
  {
    name: "agentflow: U+2029 after the name of a flow in quotes",
    input: 'agentflow-beta TB\nflow "F"\u2029\nA\nend\n',
    output: "agentflow-beta TB\n  flow F\n    A\n  end\n",
  },
  {
    name: "agentflow: U+2029 between the name of a flow in quotes and its title",
    input: 'agentflow-beta TB\nflow "F" \u2029[T]\nA\nend\n',
    output: 'agentflow-beta TB\n  flow F["T"]\n    A\n  end\n',
  },
  {
    name: "agentflow: U+2028 after the title of a connector",
    input: "agentflow-beta TB\nconnector C[ T\u2028]\n",
    output: 'agentflow-beta TB\n  connector C["T"]\n',
  },
  {
    name: "agentflow: U+2029 between a connector name and its data block",
    input: "agentflow-beta TB\nconnector c\u2029@{ a: 1 }",
    output: "agentflow-beta TB\n  connector c\u2029@{ a: 1 }\n",
  },
  {
    name: "agentflow: U+2028 between the closing quote and the `|` of an edge label",
    input: 'agentflow-beta TB\nA-->|"x"\u2028|B',
    output: "agentflow-beta TB\n  A -- x --> B\n",
  },
  {
    name: "agentflow: U+2028 before the comma of a style statement",
    input: "agentflow-beta TB\nA-->B\nstyle A fill:#f00\u2028 ,color:white",
    output:
      "agentflow-beta TB\n  A --> B\n  style A fill: #f00\u2028, color: white\n",
  },
  {
    name: "agentflow: U+2028 and spaces at the end of a flow name",
    input: "agentflow-beta TB\nflow F  \u2028  \nA\nend\n",
    output: "agentflow-beta TB\n  flow F\n    A\n  end\n",
  },
  {
    name: "agentflow: U+2029 and spaces at the end of a connector name",
    input: "agentflow-beta TB\nconnector F  \u2029  \n",
    output: "agentflow-beta TB\n  connector F\n",
  },
  {
    name: "agentflow: U+2028 ending a connector name at the end of the text",
    input: "agentflow-beta TB\nconnector F \u2028",
    output: "agentflow-beta TB\n  connector F\n",
  },
  {
    name: "agentflow: U+2028 after the keyword at the end of a flow name before a semicolon and a comment",
    input: "agentflow-beta TB\nflow Front end \u2028 ;  %% c\nA\nend\n",
    output: "agentflow-beta TB\n  flow Front end \u2028; %% c\n    A\n  end\n",
  },
  {
    name: "agentflow: vertical tab after the semicolon after the keyword at the end of a flow name before a comment",
    input: "agentflow-beta TB\nflow Front end ;\u000b%% c\nA --> B\nend\n",
    output: "agentflow-beta TB\n  flow Front end%% c\n    A --> B\n  end\n",
  },
  {
    name: "agentflow: form feed after the semicolon after the keyword at the end of a flow name before a comment",
    input: "agentflow-beta TB\nflow Front end ;\f%% c\nA --> B\nend\n",
    output: "agentflow-beta TB\n  flow Front end%% c\n    A --> B\n  end\n",
  },
  {
    name: "agentflow: U+3000 after the semicolon after the keyword at the end of a flow name before a comment",
    input: "agentflow-beta TB\nflow Front end ;\u3000%% c\nA --> B\nend\n",
    output: "agentflow-beta TB\n  flow Front end%% c\n    A --> B\n  end\n",
  },
  {
    name: "agentflow: no-break space after the semicolon after the keyword at the end of a flow name before a comment",
    input: "agentflow-beta TB\nflow Front end ;\u00a0%% c\nA --> B\nend\n",
    output: "agentflow-beta TB\n  flow Front end%% c\n    A --> B\n  end\n",
  },
  {
    name: "agentflow: U+2028 after the semicolon after the keyword at the end of a flow name before a comment",
    input: "agentflow-beta TB\nflow Front end ;\u2028%% c\nA --> B\nend\n",
    output: "agentflow-beta TB\n  flow Front end%% c\n    A --> B\n  end\n",
  },
  {
    name: "agentflow: U+2029 after the semicolon after the keyword at the end of a flow name before a comment",
    input: "agentflow-beta TB\nflow Front end ;\u2029%% c\nA --> B\nend\n",
    output: "agentflow-beta TB\n  flow Front end%% c\n    A --> B\n  end\n",
  },
  {
    name: "agentflow: U+3000 after the semicolon after the keyword at the end of a connector name before a comment",
    input: "agentflow-beta TB\nconnector Front global ;\u3000%% c\n",
    output: "agentflow-beta TB\n  connector Front global%% c\n",
  },
  {
    name: "agentflow: a tab before the keyword at the end of a flow name before a semicolon and a comment",
    input: "agentflow-beta TB\nflow Front\tend ;  %% c\nA --> B\nend\n",
    output: "agentflow-beta TB\n  flow Front\tend%% c\n    A --> B\n  end\n",
  },
  {
    name: "agentflow: a no-break space before the keyword at the end of a flow name before a semicolon and a comment",
    input: "agentflow-beta TB\nflow Front\u00a0end ;  %% c\nA --> B\nend\n",
    output:
      "agentflow-beta TB\n  flow Front\u00a0end%% c\n    A --> B\n  end\n",
  },
  {
    name: "agentflow: U+2029 after the keyword at the end of a flow name before a semicolon and a comment",
    input: "agentflow-beta TB\nflow Front end \u2029 ;  %% c\nA\nend\n",
    output: "agentflow-beta TB\n  flow Front end \u2029; %% c\n    A\n  end\n",
  },
  {
    name: "agentflow: a tab between an entity-shaped name end and a semicolon that a directive follows",
    input: "agentflow-beta TB\nflow Fr#ont\t;  %%{x}%%\nA --> B\nend\n",
    output: "agentflow-beta TB\n  flow Fr#ont %%{x}%%\n    A --> B\n  end\n",
  },
  {
    name: "agentflow: a tab between an entity-shaped name end and a semicolon that a comment follows",
    input: "agentflow-beta TB\nflow Fr#ont\t;  %% style:#x;\nA --> B\nend\n",
    output:
      "agentflow-beta TB\n  flow Fr#ont\t; %% style:#x;\n    A --> B\n  end\n",
  },
  {
    name: "agentflow: no-break space between an entity-shaped name end and a semicolon that a directive follows",
    input: "agentflow-beta TB\nflow Fr#ont\u00a0;  %%{x}%%\nA --> B\nend\n",
    output:
      "agentflow-beta TB\n  flow Fr#ont\u00a0 %%{x}%%\n    A --> B\n  end\n",
  },
  {
    name: "agentflow: U+2028 between a semicolon that a directive follows and an entity-shaped name end",
    input: "agentflow-beta TB\nconnector Front#fin ;\u2028%%{x}%%\n",
    output: "agentflow-beta TB\n  connector Front#fin %%{x}%%\n",
  },
  {
    name: "agentflow: U+2029 between a semicolon that a directive follows and an entity-shaped name end",
    input: "agentflow-beta TB\nconnector Front#fin ;\u2029%%{x}%%\n",
    output: "agentflow-beta TB\n  connector Front#fin %%{x}%%\n",
  },
  {
    name: "agentflow: a no-break space before a comment that ends the label of a vertex",
    input: "agentflow-beta TB\nA[x\u00a0%% c\n]\n",
    output: 'agentflow-beta TB\n  A["x" %% c\n  ]\n',
  },
  {
    name: "agentflow: U+3000 before a comment that ends the label of a vertex",
    input: "agentflow-beta TB\nA[x\u3000%% c\n]\n",
    output: 'agentflow-beta TB\n  A["x" %% c\n  ]\n',
  },
  {
    name: "agentflow: U+2003 before a comment that ends the label of a vertex",
    input: "agentflow-beta TB\nA[x\u2003%% c\n]\n",
    output: 'agentflow-beta TB\n  A["x" %% c\n  ]\n',
  },
  {
    name: "agentflow: U+2028 before a comment that ends the label of a vertex",
    input: "agentflow-beta TB\nA[x\u2028%% c\n]\n",
    output: 'agentflow-beta TB\n  A["x" %% c\n  ]\n',
  },
  {
    name: "agentflow: U+2029 before a comment that ends the label of a vertex",
    input: "agentflow-beta TB\nA[x\u2029%% c\n]\n",
    output: 'agentflow-beta TB\n  A["x" %% c\n  ]\n',
  },
  {
    name: "agentflow: a no-break space before a comment that ends the label of an edge",
    input: "agentflow-beta TB\nA -->|x\u00a0%% c\n| B\n",
    output: "agentflow-beta TB\n  A -->|x %% c\n  | B\n",
  },
  {
    name: "agentflow: U+3000 before a comment that ends the label of an edge",
    input: "agentflow-beta TB\nA -->|x\u3000%% c\n| B\n",
    output: "agentflow-beta TB\n  A -->|x %% c\n  | B\n",
  },
  {
    name: "agentflow: U+2003 before a comment that ends the label of an edge",
    input: "agentflow-beta TB\nA -->|x\u2003%% c\n| B\n",
    output: "agentflow-beta TB\n  A -->|x %% c\n  | B\n",
  },
  {
    name: "agentflow: U+2028 before a comment that ends the label of an edge",
    input: "agentflow-beta TB\nA -->|x\u2028%% c\n| B\n",
    output: "agentflow-beta TB\n  A -->|x %% c\n  | B\n",
  },
  {
    name: "agentflow: U+2029 before a comment that ends the label of an edge",
    input: "agentflow-beta TB\nA -->|x\u2029%% c\n| B\n",
    output: "agentflow-beta TB\n  A -->|x %% c\n  | B\n",
  },
  {
    name: "agentflow: a tab before a comment that ends the label of a vertex",
    input: "agentflow-beta TB\nA[x\t%% c\n]\n",
    output: 'agentflow-beta TB\n  A["x" %% c\n  ]\n',
  },
  {
    name: "agentflow: a no-break space before a comment with a semicolon that ends the label of a vertex",
    input: "agentflow-beta TB\nA[x\u00a0%% c;  \n]\n",
    output: "agentflow-beta TB\n  A[x %% c;\n  ]\n",
  },
  {
    name: "agentflow: U+3000 before a comment with a semicolon that ends the label of a vertex",
    input: "agentflow-beta TB\nA[x\u3000%% c;  \n]\n",
    output: "agentflow-beta TB\n  A[x %% c;\n  ]\n",
  },
  {
    name: "agentflow: U+2003 before a comment with a semicolon that ends the label of a vertex",
    input: "agentflow-beta TB\nA[x\u2003%% c;  \n]\n",
    output: "agentflow-beta TB\n  A[x %% c;\n  ]\n",
  },
  {
    name: "agentflow: U+2028 before a comment with a semicolon that ends the label of a vertex",
    input: "agentflow-beta TB\nA[x\u2028%% c;  \n]\n",
    output: "agentflow-beta TB\n  A[x %% c;\n  ]\n",
  },
  {
    name: "agentflow: U+2029 before a comment with a semicolon that ends the label of a vertex",
    input: "agentflow-beta TB\nA[x\u2029%% c;  \n]\n",
    output: "agentflow-beta TB\n  A[x %% c;\n  ]\n",
  },
  {
    name: "agentflow: a tab before a comment with a semicolon that ends the label of a vertex",
    input: "agentflow-beta TB\nA[x\t%% c;  \n]\n",
    output: "agentflow-beta TB\n  A[x %% c;\n  ]\n",
  },
  {
    name: "agentflow: a tab before a comment that ends the label of an edge",
    input: "agentflow-beta TB\nA -->|x\t%% c\n| B\n",
    output: "agentflow-beta TB\n  A -->|x %% c\n  | B\n",
  },
  {
    name: "agentflow: a no-break space before a comment with a semicolon that ends the label of an edge",
    input: "agentflow-beta TB\nA -->|x\u00a0%% c;  \n| B\n",
    output: "agentflow-beta TB\n  A -->|x %% c;\n  | B\n",
  },
  {
    name: "agentflow: U+3000 before a comment with a semicolon that ends the label of an edge",
    input: "agentflow-beta TB\nA -->|x\u3000%% c;  \n| B\n",
    output: "agentflow-beta TB\n  A -->|x %% c;\n  | B\n",
  },
  {
    name: "agentflow: U+2003 before a comment with a semicolon that ends the label of an edge",
    input: "agentflow-beta TB\nA -->|x\u2003%% c;  \n| B\n",
    output: "agentflow-beta TB\n  A -->|x %% c;\n  | B\n",
  },
  {
    name: "agentflow: U+2028 before a comment with a semicolon that ends the label of an edge",
    input: "agentflow-beta TB\nA -->|x\u2028%% c;  \n| B\n",
    output: "agentflow-beta TB\n  A -->|x %% c;\n  | B\n",
  },
  {
    name: "agentflow: U+2029 before a comment with a semicolon that ends the label of an edge",
    input: "agentflow-beta TB\nA -->|x\u2029%% c;  \n| B\n",
    output: "agentflow-beta TB\n  A -->|x %% c;\n  | B\n",
  },
  {
    name: "agentflow: a tab before a comment with a semicolon that ends the label of an edge",
    input: "agentflow-beta TB\nA -->|x\t%% c;  \n| B\n",
    output: "agentflow-beta TB\n  A -->|x %% c;\n  | B\n",
  },
  {
    name: "agentflow: U+2028 after `end ;` of a flow on a kept line, then a statement",
    input: "agentflow-beta TB\nflow F[x;]; A --> B; end ;\u2028C\n",
    output: "agentflow-beta TB\n  flow F[x;]; A --> B; end ; C\n",
  },
  {
    name: "agentflow: U+2028 after `end ;` of a flow on a kept line, then a line break",
    input: "agentflow-beta TB\nflow F[x;]; A --> B; end ;\u2028\nC\n",
    output: "agentflow-beta TB\n  flow F[x;]; A --> B;\n  end\n  C\n",
  },
  {
    name: "agentflow: U+2028 after `end ;` of a flow on a kept line, then a comment",
    input: "agentflow-beta TB\nflow F[x;]; A --> B; end ;\u2028%% c\n",
    output: "agentflow-beta TB\n  flow F[x;]; A --> B;\n  end %% c\n",
  },
  {
    name: "agentflow: U+2028 after `end ;` of a flow on a kept line, then a directive",
    input: "agentflow-beta TB\nflow F[x;]; A --> B; end ;\u2028%%{x}%%\n",
    output: "agentflow-beta TB\n  flow F[x;]; A --> B;\n  end %%{x}%%\n",
  },
  {
    name: "agentflow: U+2028 after `end ;` of a flow on a kept line, then a second `;`",
    input: "agentflow-beta TB\nflow F[x;]; A --> B; end ;\u2028;\n",
    output: "agentflow-beta TB\n  flow F[x;]; A --> B;\n  end\n",
  },
  {
    name: "agentflow: U+2028 after `end ;` of a flow on a kept line, then the end of the text",
    input: "agentflow-beta TB\nflow F[x;]; A --> B; end ;\u2028",
    output: "agentflow-beta TB\n  flow F[x;]; A --> B;\n  end\n",
  },
  {
    name: "agentflow: U+2028 between `end` and `;` of a flow on a kept line, then a comment",
    input: "agentflow-beta TB\nflow F[x;]; A --> B; end \u2028;  %% c\n",
    output: "agentflow-beta TB\n  flow F[x;]; A --> B;\n  end %% c\n",
  },
  {
    name: "agentflow: U+2029 after `end ;` of a flow on a kept line, then a statement",
    input: "agentflow-beta TB\nflow F[x;]; A --> B; end ;\u2029C\n",
    output: "agentflow-beta TB\n  flow F[x;]; A --> B; end ; C\n",
  },
  {
    name: "agentflow: U+2029 after `end ;` of a flow on a kept line, then a line break",
    input: "agentflow-beta TB\nflow F[x;]; A --> B; end ;\u2029\nC\n",
    output: "agentflow-beta TB\n  flow F[x;]; A --> B;\n  end\n  C\n",
  },
  {
    name: "agentflow: U+2029 after `end ;` of a flow on a kept line, then a comment",
    input: "agentflow-beta TB\nflow F[x;]; A --> B; end ;\u2029%% c\n",
    output: "agentflow-beta TB\n  flow F[x;]; A --> B;\n  end %% c\n",
  },
  {
    name: "agentflow: U+2029 after `end ;` of a flow on a kept line, then a directive",
    input: "agentflow-beta TB\nflow F[x;]; A --> B; end ;\u2029%%{x}%%\n",
    output: "agentflow-beta TB\n  flow F[x;]; A --> B;\n  end %%{x}%%\n",
  },
  {
    name: "agentflow: U+2029 after `end ;` of a flow on a kept line, then a second `;`",
    input: "agentflow-beta TB\nflow F[x;]; A --> B; end ;\u2029;\n",
    output: "agentflow-beta TB\n  flow F[x;]; A --> B;\n  end\n",
  },
  {
    name: "agentflow: U+2029 after `end ;` of a flow on a kept line, then the end of the text",
    input: "agentflow-beta TB\nflow F[x;]; A --> B; end ;\u2029",
    output: "agentflow-beta TB\n  flow F[x;]; A --> B;\n  end\n",
  },
  {
    name: "agentflow: U+2029 between `end` and `;` of a flow on a kept line, then a comment",
    input: "agentflow-beta TB\nflow F[x;]; A --> B; end \u2029;  %% c\n",
    output: "agentflow-beta TB\n  flow F[x;]; A --> B;\n  end %% c\n",
  },
  {
    name: "agentflow: U+2028 between two `end` of nested flows on a kept line",
    input: "agentflow-beta TB\nflow F; flow G; A[x;] --> B; end \u2028end\n",
    output:
      "agentflow-beta TB\n  flow F; flow G; A[x;] --> B;\n    end\n  end\n",
  },
  {
    name: "agentflow: U+2028 after the `;` between two `end` of nested flows on a kept line",
    input:
      'agentflow-beta TB\nflow F; flow G; A[x;] --> B; end ;\u2028end\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow F; flow G; A[x;] --> B;\n    end\n    ;\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: U+2028 after a space after the `;` between two `end` of nested flows on a kept line",
    input:
      'agentflow-beta TB\nflow F; flow G; A[x;] --> B; end ; \u2028end\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow F; flow G; A[x;] --> B;\n    end\n    ;\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: U+2028 after two `end` of nested flows on a kept line",
    input: "agentflow-beta TB\nflow F; flow G; A[x;] --> B; end end\u2028\n",
    output:
      "agentflow-beta TB\n  flow F; flow G; A[x;] --> B;\n    end\n  end\n",
  },
  {
    name: "agentflow: U+2029 between two `end` of nested flows on a kept line",
    input: "agentflow-beta TB\nflow F; flow G; A[x;] --> B; end \u2029end\n",
    output:
      "agentflow-beta TB\n  flow F; flow G; A[x;] --> B;\n    end\n  end\n",
  },
  {
    name: "agentflow: U+2029 after the `;` between two `end` of nested flows on a kept line",
    input:
      'agentflow-beta TB\nflow F; flow G; A[x;] --> B; end ;\u2029end\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow F; flow G; A[x;] --> B;\n    end\n    ;\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: U+2029 after a space after the `;` between two `end` of nested flows on a kept line",
    input:
      'agentflow-beta TB\nflow F; flow G; A[x;] --> B; end ; \u2029end\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow F; flow G; A[x;] --> B;\n    end\n    ;\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: U+2029 after two `end` of nested flows on a kept line",
    input: "agentflow-beta TB\nflow F; flow G; A[x;] --> B; end end\u2029\n",
    output:
      "agentflow-beta TB\n  flow F; flow G; A[x;] --> B;\n    end\n  end\n",
  },
  {
    name: "agentflow: U+2028 after the `end` of a flow on a kept line, then a line break",
    input: "agentflow-beta TB\nflow F; A[x;] --> B; end \u2028\n",
    output: "agentflow-beta TB\n  flow F; A[x;] --> B;\n  end\n",
  },
  {
    name: "agentflow: U+2028 after the `end` of a flow on a kept line, then the end of the text",
    input: "agentflow-beta TB\nflow F; A[x;] --> B; end \u2028",
    output: "agentflow-beta TB\n  flow F; A[x;] --> B;\n  end\n",
  },
  {
    name: "agentflow: U+2028 after the `end` of a flow on a kept line, then a statement",
    input: "agentflow-beta TB\nflow F; A[x;] --> B; end \u2028C\n",
    output: "agentflow-beta TB\n  flow F; A[x;] --> B; end C\n",
  },
  {
    name: "agentflow: U+2028 after the `end` of a flow on a kept line, then a line break and a statement",
    input: "agentflow-beta TB\nflow F; A[x;] --> B; end \u2028\nC\n",
    output: "agentflow-beta TB\n  flow F; A[x;] --> B;\n  end\n  C\n",
  },
  {
    name: "agentflow: U+2029 after the `end` of a flow on a kept line, then a line break",
    input: "agentflow-beta TB\nflow F; A[x;] --> B; end \u2029\n",
    output: "agentflow-beta TB\n  flow F; A[x;] --> B;\n  end\n",
  },
  {
    name: "agentflow: U+2029 after the `end` of a flow on a kept line, then the end of the text",
    input: "agentflow-beta TB\nflow F; A[x;] --> B; end \u2029",
    output: "agentflow-beta TB\n  flow F; A[x;] --> B;\n  end\n",
  },
  {
    name: "agentflow: U+2029 after the `end` of a flow on a kept line, then a statement",
    input: "agentflow-beta TB\nflow F; A[x;] --> B; end \u2029C\n",
    output: "agentflow-beta TB\n  flow F; A[x;] --> B; end C\n",
  },
  {
    name: "agentflow: U+2029 after the `end` of a flow on a kept line, then a line break and a statement",
    input: "agentflow-beta TB\nflow F; A[x;] --> B; end \u2029\nC\n",
    output: "agentflow-beta TB\n  flow F; A[x;] --> B;\n  end\n  C\n",
  },
  {
    name: "agentflow: U+2028 after `end ;;` of a flow with an ignored `;`",
    input: "agentflow-beta TB\nflow F[style:#x;]; A --> B; end ;;\u2028\n",
    output: "agentflow-beta TB\n  flow F[style:#x;]; A --> B; end ;;\u2028\n",
  },
  {
    name: "agentflow: U+2029 after `end ;;` of a flow with an ignored `;`",
    input: "agentflow-beta TB\nflow F[style:#x;]; A --> B; end ;;\u2029\n",
    output: "agentflow-beta TB\n  flow F[style:#x;]; A --> B; end ;;\u2029\n",
  },
  {
    name: "agentflow: U+2028 after the `;` after the inner `end` of nested flows, before a statement and the last `end`",
    input:
      "agentflow-beta TB\nflow F; flow G; A[x;] --> B; end;\u2028 C; end\n",
    output:
      "agentflow-beta TB\n  flow F; flow G; A[x;] --> B; end; C;\n  end\n",
  },
  {
    name: "agentflow: U+2029 after the `;` after the inner `end` of nested flows, before a statement and the last `end`",
    input:
      "agentflow-beta TB\nflow F; flow G; A[x;] --> B; end;\u2029 C; end\n",
    output:
      "agentflow-beta TB\n  flow F; flow G; A[x;] --> B; end; C;\n  end\n",
  },
  {
    name: "agentflow: U+2028 after the `;` that follows two spaced directives, after an erased click statement and a space, then a statement",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u" \n%%{init: {}}%% %%{init: {}}%%;\u2028B\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u" \n  %%{init: {}}%% %%{init: {}}%%\n  B\n',
  },
  {
    name: "agentflow: U+2028 after a line of `;` and a comment ending with a `;`, after an erased click statement and a space",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u" \n;%% c;\u2028\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u" \n  ; %% c;\u2028\n  B\n',
  },
  {
    name: "agentflow: U+2028 after a directive, a `;`, and a comment ending with a `;`, after an erased click statement and a space",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u" \n%%{init: {}}%%;%% c;\u2028\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u" \n  %%{init: {}}%%; %% c;\u2028\n  B\n',
  },
  {
    name: "agentflow: U+2028 after a line that starts with a `;` and has spaced directives, then an empty line, after an erased click statement",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u"\n;%%{init: {}}%% %%{init: {}}%%\u2028\n\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\n;\n  %%{init: {}}%% %%{init: {}}%%\n\n  B\n',
  },
  {
    name: "agentflow: U+2029 after the `;` that follows two spaced directives, after an erased click statement and a space, then a statement",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u" \n%%{init: {}}%% %%{init: {}}%%;\u2029B\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u" \n  %%{init: {}}%% %%{init: {}}%%\n  B\n',
  },
  {
    name: "agentflow: U+2029 after a line of `;` and a comment ending with a `;`, after an erased click statement and a space",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u" \n;%% c;\u2029\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u" \n  ; %% c;\u2029\n  B\n',
  },
  {
    name: "agentflow: U+2029 after a directive, a `;`, and a comment ending with a `;`, after an erased click statement and a space",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u" \n%%{init: {}}%%;%% c;\u2029\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u" \n  %%{init: {}}%%; %% c;\u2029\n  B\n',
  },
  {
    name: "agentflow: U+2029 after a line that starts with a `;` and has spaced directives, then an empty line, after an erased click statement",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u"\n;%%{init: {}}%% %%{init: {}}%%\u2029\n\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\n;\n  %%{init: {}}%% %%{init: {}}%%\n\n  B\n',
  },
  {
    name: "agentflow: U+2028 after the `;` that follows two spaced directives, then a statement, after an erased click statement and a line of only a `;`",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u"\n;\n%%{init: {}}%% %%{init: {}}%%;\u2028B\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\n;\n  %%{init: {}}%% %%{init: {}}%%\n  B\n',
  },
  {
    name: "agentflow: U+2028 after the `;` that follows two spaced directives, then a statement, after an erased click statement, a space, and a line of only a `;`",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u" \n;\n%%{init: {}}%% %%{init: {}}%%;\u2028B\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u" \n  %%{init: {}}%% %%{init: {}}%%\n  B\n',
  },
  {
    name: "agentflow: U+2028 after a line of `;` and a comment ending with a `;`, right after an erased click statement",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u"\n;%% c;\u2028\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\n  %% c;\u2028\n  B\n',
  },
  {
    name: "agentflow: U+2028 after a line of `;` and a comment ending with a `;`, after an erased click statement and a line of only a `;`",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u"\n;\n;%% c;\u2028\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\n;\n  ; %% c;\u2028\n  B\n',
  },
  {
    name: "agentflow: U+2028 after a line of `;` and a comment ending with a `;`, after an erased click statement, a space, and a line of only a `;`",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u" \n;\n;%% c;\u2028\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u" \n  ; %% c;\u2028\n  B\n',
  },
  {
    name: "agentflow: U+2028 after a directive, a `;`, and a comment ending with a `;`, right after an erased click statement",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u"\n%%{init: {}}%%;%% c;\u2028\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\n  %%{init: {}}%% %% c;\u2028\n  B\n',
  },
  {
    name: "agentflow: U+2028 after a directive, a `;`, and a comment ending with a `;`, after an erased click statement and a line of only a `;`",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u"\n;\n%%{init: {}}%%;%% c;\u2028\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\n;\n  %%{init: {}}%%; %% c;\u2028\n  B\n',
  },
  {
    name: "agentflow: U+2028 after a directive, a `;`, and a comment ending with a `;`, after an erased click statement, a space, and a line of only a `;`",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u" \n;\n%%{init: {}}%%;%% c;\u2028\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u" \n  %%{init: {}}%%; %% c;\u2028\n  B\n',
  },
  {
    name: "agentflow: U+2028 after a directive, a `;`, a space, and a comment ending with a `;`, right after an erased click statement",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u"\n%%{init: {}}%%; %% c;\u2028\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\n  %%{init: {}}%% %% c;\u2028\n  B\n',
  },
  {
    name: "agentflow: U+2028 after a directive, a `;`, a space, and a comment ending with a `;`, after an erased click statement and a line of only a `;`",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u"\n;\n%%{init: {}}%%; %% c;\u2028\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\n;\n  %%{init: {}}%%; %% c;\u2028\n  B\n',
  },
  {
    name: "agentflow: U+2028 after a directive, a `;`, a space, and a comment ending with a `;`, after an erased click statement, a space, and a line of only a `;`",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u" \n;\n%%{init: {}}%%; %% c;\u2028\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u" \n  %%{init: {}}%%; %% c;\u2028\n  B\n',
  },
  {
    name: "agentflow: U+2028 after a line that starts with a `;` and has spaced directives, then an empty line, after an erased click statement and a space",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u" \n;%%{init: {}}%% %%{init: {}}%%\u2028\n\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u" \n  %%{init: {}}%% %%{init: {}}%%\n\n  B\n',
  },
  {
    name: "agentflow: U+2028 after a line that starts with a `;` and has spaced directives, then an empty line, after an erased click statement and a line of only a `;`",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u"\n;\n;%%{init: {}}%% %%{init: {}}%%\u2028\n\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\n;\n  %%{init: {}}%% %%{init: {}}%%\n\n  B\n',
  },
  {
    name: "agentflow: U+2028 after a line that starts with a `;` and has spaced directives, then an empty line, after an erased click statement, a space, and a line of only a `;`",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u" \n;\n;%%{init: {}}%% %%{init: {}}%%\u2028\n\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u" \n  %%{init: {}}%% %%{init: {}}%%\n\n  B\n',
  },
  {
    name: "agentflow: U+2029 after the `;` that follows two spaced directives, then a statement, after an erased click statement and a line of only a `;`",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u"\n;\n%%{init: {}}%% %%{init: {}}%%;\u2029B\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\n;\n  %%{init: {}}%% %%{init: {}}%%\n  B\n',
  },
  {
    name: "agentflow: U+2029 after the `;` that follows two spaced directives, then a statement, after an erased click statement, a space, and a line of only a `;`",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u" \n;\n%%{init: {}}%% %%{init: {}}%%;\u2029B\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u" \n  %%{init: {}}%% %%{init: {}}%%\n  B\n',
  },
  {
    name: "agentflow: U+2029 after a line of `;` and a comment ending with a `;`, right after an erased click statement",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u"\n;%% c;\u2029\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\n  %% c;\u2029\n  B\n',
  },
  {
    name: "agentflow: U+2029 after a line of `;` and a comment ending with a `;`, after an erased click statement and a line of only a `;`",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u"\n;\n;%% c;\u2029\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\n;\n  ; %% c;\u2029\n  B\n',
  },
  {
    name: "agentflow: U+2029 after a line of `;` and a comment ending with a `;`, after an erased click statement, a space, and a line of only a `;`",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u" \n;\n;%% c;\u2029\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u" \n  ; %% c;\u2029\n  B\n',
  },
  {
    name: "agentflow: U+2029 after a directive, a `;`, and a comment ending with a `;`, right after an erased click statement",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u"\n%%{init: {}}%%;%% c;\u2029\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\n  %%{init: {}}%% %% c;\u2029\n  B\n',
  },
  {
    name: "agentflow: U+2029 after a directive, a `;`, and a comment ending with a `;`, after an erased click statement and a line of only a `;`",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u"\n;\n%%{init: {}}%%;%% c;\u2029\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\n;\n  %%{init: {}}%%; %% c;\u2029\n  B\n',
  },
  {
    name: "agentflow: U+2029 after a directive, a `;`, and a comment ending with a `;`, after an erased click statement, a space, and a line of only a `;`",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u" \n;\n%%{init: {}}%%;%% c;\u2029\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u" \n  %%{init: {}}%%; %% c;\u2029\n  B\n',
  },
  {
    name: "agentflow: U+2029 after a directive, a `;`, a space, and a comment ending with a `;`, right after an erased click statement",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u"\n%%{init: {}}%%; %% c;\u2029\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\n  %%{init: {}}%% %% c;\u2029\n  B\n',
  },
  {
    name: "agentflow: U+2029 after a directive, a `;`, a space, and a comment ending with a `;`, after an erased click statement and a line of only a `;`",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u"\n;\n%%{init: {}}%%; %% c;\u2029\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\n;\n  %%{init: {}}%%; %% c;\u2029\n  B\n',
  },
  {
    name: "agentflow: U+2029 after a directive, a `;`, a space, and a comment ending with a `;`, after an erased click statement, a space, and a line of only a `;`",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u" \n;\n%%{init: {}}%%; %% c;\u2029\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u" \n  %%{init: {}}%%; %% c;\u2029\n  B\n',
  },
  {
    name: "agentflow: U+2029 after a line that starts with a `;` and has spaced directives, then an empty line, after an erased click statement and a space",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u" \n;%%{init: {}}%% %%{init: {}}%%\u2029\n\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u" \n  %%{init: {}}%% %%{init: {}}%%\n\n  B\n',
  },
  {
    name: "agentflow: U+2029 after a line that starts with a `;` and has spaced directives, then an empty line, after an erased click statement and a line of only a `;`",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u"\n;\n;%%{init: {}}%% %%{init: {}}%%\u2029\n\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u"\n;\n  %%{init: {}}%% %%{init: {}}%%\n\n  B\n',
  },
  {
    name: "agentflow: U+2029 after a line that starts with a `;` and has spaced directives, then an empty line, after an erased click statement, a space, and a line of only a `;`",
    input:
      'agentflow-beta TB\nA\nB\nclick A href click "/u" \n;\n;%%{init: {}}%% %%{init: {}}%%\u2029\n\nB\n',
    output:
      'agentflow-beta TB\n  A\n  B\n  click A href click "/u" \n  %%{init: {}}%% %%{init: {}}%%\n\n  B\n',
  },
  {
    name: "agentflow: no-break space after the exit of a click id before a directive and a semicolon",
    input: "agentflow-beta TB\nconnector click A \u00a0%%{init: {}}%% ;",
    output: "agentflow-beta TB\n  connector click A \u00a0%%{init: {}}%%\n",
  },
  {
    name: "agentflow: a form feed after the semicolons that end a heading line",
    input: "agentflow-beta TB\nflow F%% style:#x ;;\f\nA\nend\n",
    output: "agentflow-beta TB\n  flow F%% style:#x\n    A\n  end\n",
  },
  {
    name: "agentflow: no-break space before a directive and a semicolon that a statement follows",
    input: "agentflow-beta TB\nconnector click A \u00a0%%{init: {}}%% ;\nB\n",
    output:
      "agentflow-beta TB\n  connector click A \u00a0%%{init: {}}%%\n  B\n",
  },
  {
    name: "agentflow: no-break space after an empty string before a directive and a semicolon",
    input: 'agentflow-beta TB\nconnector "" \u00a0%%{init: {}}%% ;',
    output: 'agentflow-beta TB\n  connector "" \u00a0%%{init: {}}%%\n',
  },
  {
    name: "agentflow: no-break space after an empty string after click before a directive and a semicolon",
    input: 'agentflow-beta TB\nconnector click "" \u00a0%%{init: {}}%% ;',
    output: 'agentflow-beta TB\n  connector click "" \u00a0%%{init: {}}%%\n',
  },
  {
    name: "agentflow: no-break space that ends a click id before a directive",
    input: "agentflow-beta TB\nconnector click F\u00a0%%{init: {}}%%  \nB\n",
    output: "agentflow-beta TB\n  connector click F\u00a0%%{init: {}}%%\n  B\n",
  },
  {
    name: "agentflow: no-break space after an empty string before a semicolon and a comment",
    input: 'agentflow-beta TB\nconnector ""\u00a0; %% c\nB\n',
    output: 'agentflow-beta TB\n  connector ""\u00a0 %% c\n  B\n',
  },
  {
    name: "agentflow: no-break space after an empty string before a line break and a semicolon",
    input: 'agentflow-beta TB\nconnector ""\u00a0\n;\nB\n',
    output: 'agentflow-beta TB\n  connector ""\u00a0\n  B\n',
  },
  {
    name: "agentflow: no-break space at the start of the line of a semicolon after an empty string after click",
    input: 'agentflow-beta TB\nconnector click ""\n\u00a0;\nB\n',
    output: 'agentflow-beta TB\n  connector click ""\n\u00a0\n  B\n',
  },
  {
    name: "agentflow: no-break space after an empty string before two semicolons and a comment",
    input: 'agentflow-beta TB\nconnector "" \u00a0;;%% c\nB\n',
    output: 'agentflow-beta TB\n  connector "" \u00a0 %% c\n  B\n',
  },
  {
    name: "agentflow: no-break space and a space after an empty string after click before a semicolon and a comment",
    input: 'agentflow-beta TB\nconnector click ""\u00a0 ;%% c\nB\n',
    output: 'agentflow-beta TB\n  connector click ""\u00a0 ; %% c\n  B\n',
  },
  {
    name: "agentflow: no-break space after an empty string after click before a comment",
    input: 'agentflow-beta TB\nconnector click "" \u00a0 ; %% c\nB\n',
    output: 'agentflow-beta TB\n  connector click "" \u00a0 %% c\n  B\n',
  },
  {
    name: "agentflow: no-break space between a directive and the semicolon after a click id",
    input: "agentflow-beta TB\nconnector click F %%{init: {}}%% \u00a0 ;",
    output: "agentflow-beta TB\n  connector click F %%{init: {}}%%\n",
  },
  {
    name: "agentflow: U+2028 before a kept separator with style:#x in the name",
    input:
      "agentflow-beta TB\nA-->click;connector style:#x click F%%{x}%%\u2028;B\n",
    output:
      "agentflow-beta TB\n  A --> click;connector style:#x click F%%{x}%%\u2028;B\n",
  },
  {
    name: "agentflow: U+2028 before a kept separator after a click id and a directive",
    input: "agentflow-beta TB\nA-->click;connector click F%%{x}%%\u2028;B\n",
    output:
      "agentflow-beta TB\n  A --> click;connector click F%%{x}%%\u2028;B\n",
  },
  {
    name: "agentflow: U+2028 ending a click id before a separator and a directive",
    input: "agentflow-beta TB\nconnector click F%%{x}%%\u2028; %%{y}%%\nB\n",
    output:
      "agentflow-beta TB\n  connector click F%%{x}%%\u2028; %%{y}%%\n  B\n",
  },
  {
    name: "agentflow: U+2028 ending a click id before a separator and a comment",
    input:
      "agentflow-beta TB\nconnector click F%%{x}%%\u2028; %% style:#x;\nB\n",
    output:
      "agentflow-beta TB\n  connector click F%%{x}%%\u2028; %% style:#x;\n  B\n",
  },
  {
    name: "agentflow: no-break space before a kept separator after a click id and a directive",
    input: "agentflow-beta TB\nA-->click;connector click F%%{x}%%\u00a0;B\n",
    output:
      "agentflow-beta TB\n  A --> click;connector click F%%{x}%%\u00a0;B\n",
  },
  {
    name: "agentflow: tab after a click id before an ignored semicolon and a comment",
    input:
      "agentflow-beta TB\nA-->click;style A fill: red;B:[#z];connector click F\t;%% c\nB\n",
    output:
      "agentflow-beta TB\n  A --> click;style A fill: red;B:[#z];connector click F ; %% c\n  B\n",
  },
  {
    name: "agentflow: whitespace-only connector name before a dropped separator",
    input: "agentflow-beta TB\nconnector    ;B\n",
    output: "agentflow-beta TB\n  connector    \n  B\n",
  },
  {
    name: "agentflow: whitespace-only flow name before a dropped separator",
    input: "agentflow-beta TB\nflow    ;A\nend\n",
    output: "agentflow-beta TB\n  flow    \n    A\n  end\n",
  },
  {
    name: "agentflow: whitespace-only connector name before a line break",
    input: "agentflow-beta TB\nconnector    \nB\n",
    output: "agentflow-beta TB\n  connector    \n  B\n",
  },
  {
    name: "agentflow: whitespace-only connector name at the end of the text",
    input: "agentflow-beta TB\nconnector    ",
    output: "agentflow-beta TB\n  connector    \n",
  },
  {
    name: "agentflow: click id that would form an entity before an ignored semicolon and a comment",
    input:
      "agentflow-beta TB\nA-->click;style A fill: red;B:[#z];connector click #x  ;%% c\nB\n",
    output:
      "agentflow-beta TB\n  A --> click;style A fill: red;B:[#z];connector click #x  ; %% c\n  B\n",
  },
  {
    name: "agentflow: U+2028 in a whitespace-only connector name",
    input: "agentflow-beta TB\nconnector  \u2028;B\n",
    output: "agentflow-beta TB\n  connector  \u2028\n  B\n",
  },
  {
    name: "agentflow: U+2029 and a space in a whitespace-only flow name",
    input: "agentflow-beta TB\nflow   \u2029 ;A\nend\n",
    output: "agentflow-beta TB\n  flow   \u2029 \n    A\n  end\n",
  },
  {
    name: "agentflow: whitespace-only connector name before a kept separator",
    input: "agentflow-beta TB\nA-->click;connector    ;B\n",
    output: "agentflow-beta TB\n  A --> click;connector    ;B\n",
  },
  {
    name: "agentflow: whitespace-only connector name before a directive",
    input: "agentflow-beta TB\nconnector    %%{x}%%\nB\n",
    output: "agentflow-beta TB\n  connector    %%{x}%%\n  B\n",
  },
  {
    name: "agentflow: tab that ends a click id after a directive in an empty name",
    input:
      'agentflow-beta TB\nA-->click;style A fill: red;B:[#z];connector click ""%%{x}%%\t; \nB\n',
    output:
      'agentflow-beta TB\n  A --> click;style A fill: red;B:[#z];connector click ""%%{x}%%\t; \n  B\n',
  },
  {
    name: "agentflow: directive before a whitespace-only connector name with U+2028",
    input: "agentflow-beta TB\nconnector %%{x}%% \u2028;B\n",
    output: "agentflow-beta TB\n  connector %%{x}%% \u2028\n  B\n",
  },
  {
    name: "agentflow: directive before a whitespace-only connector name with spaces",
    input: "agentflow-beta TB\nconnector %%{x}%%   ;B\n",
    output: "agentflow-beta TB\n  connector %%{x}%%   \n  B\n",
  },
  {
    name: "agentflow: directive before a whitespace-only flow name with U+2028",
    input: "agentflow-beta TB\nflow %%{x}%% \u2028;A\nend\n",
    output: "agentflow-beta TB\n  flow %%{x}%% \u2028\n    A\n  end\n",
  },
  {
    name: "agentflow: whitespace-only flow name with U+2028 before a kept separator",
    input: "agentflow-beta TB\nflow \u2028  ;A\nend\n",
    output: "agentflow-beta TB\n  flow \u2028  ;\n    A\n  end\n",
  },
  {
    name: "agentflow: whitespace-only connector name with U+2028 before a kept separator",
    input: "agentflow-beta TB\nconnector \u2028  ;B\n",
    output: "agentflow-beta TB\n  connector \u2028  ;\n  B\n",
  },
  {
    name: "agentflow: no-break space that a printed space stands for after a click id",
    input: 'agentflow-beta TB\nconnector click "" %%{x}%%\u00a0%%{y}%%;\nB\n',
    output: 'agentflow-beta TB\n  connector click "" %%{x}%% %%{y}%%\n  B\n',
  },
  {
    name: "agentflow: spaces after U+2028 at the end of a name before a kept separator",
    input: "agentflow-beta TB\nA-->click;connector F  \u2028  ;B\n",
    output: "agentflow-beta TB\n  A --> click;connector F  \u2028;B\n",
  },
  {
    name: "agentflow: a semicolon that a moved flow would read as the end of an entity",
    input: "agentflow-beta TB\nA[style:#x]; flow #x;  \nend;C[style:#z];;D\n",
    output:
      'agentflow-beta TB\n  A["style:#x"]\n  flow #x  \nend;C[style:#z];;D\n',
  },
  {
    name: "agentflow: a semicolon that a click id of a moved flow would take",
    input:
      "agentflow-beta TB\nA[style:#x]; flow click x;  \nend;C[style:#z];;D\n",
    output:
      'agentflow-beta TB\n  A["style:#x"]\n  flow click x  \nend;C[style:#z];;D\n',
  },
  {
    name: "agentflow: a semicolon of a comment after a moved flow",
    input:
      "agentflow-beta TB\nA[style:#x]; flow s %% #x;  \nend;C[style:#z];;D\n",
    output:
      'agentflow-beta TB\n  A["style:#x"]\n  flow s %% #x;  \nend;C[style:#z];;D\n',
  },
  {
    name: "agentflow: a semicolon on a later line of a moved flow",
    input:
      "agentflow-beta TB\nflow F\nA[style:#x]; connector #x;  \nend;C[style:#z];;D\n",
    output:
      'agentflow-beta TB\n  flow F\nA["style:#x"]; connector #x;  \nend;C[style:#z];;D\n',
  },
  {
    name: "agentflow: a semicolon that a moved flow would read after a description block",
    input:
      "agentflow-beta TB\nA[style:#x]; accDescr {%%{q}%%d} flow #x;  \nend;C[style:#z];;D\n",
    output:
      'agentflow-beta TB\n  A["style:#x"]\n  accDescr: %%{q}%% d\n  flow #x  \nend;C[style:#z];;D\n',
  },
  {
    name: "agentflow: a connector name that would read its semicolon after a description block takes the colon",
    input:
      "agentflow-beta TB\nA-->click;accDescr {%%{b}%%style:#x} B; connector #x%%{d}%%;  \nC\n",
    output:
      "agentflow-beta TB\n  A --> click;accDescr: %%{b}%% style:#x\n  B\n  connector #x%%{d}%%\n  C\n",
  },
  {
    name: "agentflow: a flow name that would read its semicolon after a description block takes the colon",
    input:
      "agentflow-beta TB\nA-->click;accDescr {%%{b}%%style:#x} flow #x%%{d}%%;  \nend\n",
    output:
      "agentflow-beta TB\n  A --> click;accDescr: %%{b}%% style:#x\n  flow #x %%{d}%%\n  end\n",
  },
  {
    name: "agentflow: a connector in a flow that would read its semicolon after a description block takes the colon",
    input:
      "agentflow-beta TB\nA-->click;accDescr {%%{b}%%style:#x} flow f; connector #x%%{d}%%;  \nend\n",
    output:
      "agentflow-beta TB\n  A --> click;accDescr: %%{b}%% style:#x\n  flow f\n    connector #x%%{d}%%\n  end\n",
  },
  {
    name: "agentflow: a separator before a description block that takes the colon becomes a line break",
    input:
      "agentflow-beta TB\nA-->click;style A fill:#f00,stroke:red;accDescr %%{b}%%{d} flow #x%%{d}%%;  \nend\n",
    output:
      "agentflow-beta TB\n  A --> click;style A fill: #f00, stroke: red\n  accDescr %%{b}%%: d\n  flow #x %%{d}%%\n  end\n",
  },
  {
    name: "agentflow: spacing kept where a read semicolon would take a member from a flow",
    input:
      'agentflow-beta LR\nflow s["s"]\n;\nX\nend\nglobal\nA-->click;style A fill:#f00,stroke:red;accDescr {};\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta LR\n  flow s["s"]\n    ;\n    X\n  end\n  global\n    A --> click;style A fill:#f00,stroke:red;accDescr {};\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: spacing kept where a read semicolon would add a member to a flow",
    input:
      'agentflow-beta LR\nflow s\nA-->click;style A fill:#f00,stroke:red;accDescr {};\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta LR\n  flow s\n    A --> click;style A fill:#f00,stroke:red;accDescr {};\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: spacing where a read semicolon after a description block changes no member",
    input:
      "agentflow-beta LR\nglobal\nA-->click;style A fill:#f00,stroke:red;accDescr {};\nend\n",
    output:
      "agentflow-beta LR\n  global\n    A --> click;style A fill: #f00, stroke: red;accDescr {};\n  end\n",
  },
  {
    name: "agentflow: two description blocks that each split one line",
    input:
      "agentflow-beta TB\nA[style:#x]; accDescr {%%{q}%%d} X; accDescr {%%{r}%%e} C-->D; connector #y%%{d}%%;\n",
    output:
      'agentflow-beta TB\n  A["style:#x"]\n  accDescr: %%{q}%% d\n  X\n  accDescr: %%{r}%% e\n  C --> D\n  connector #y%%{d}%%\n',
  },
  {
    name: "agentflow: a description block after the split that another makes",
    input:
      "agentflow-beta TB\nA[style:#x]; accDescr {%%{b}%%d} accDescr {%%{c}%%e} connector #x;  \nB\n",
    output:
      'agentflow-beta TB\n  A["style:#x"]\n  accDescr: %%{b}%% d\n  accDescr: %%{c}%% e\n  connector #x\n  B\n',
  },
  {
    name: "agentflow: spacing after the empty statement that gives a flow its semicolon",
    input:
      'agentflow-beta TB\nflow s\n;\nA-->click;style A fill:#f00,stroke:red;accDescr {};\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow s\n    ;\n    A --> click;style A fill: #f00, stroke: red;accDescr {};\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: spacing before the semicolon that a flow gets next",
    input:
      'agentflow-beta TB\nflow s\nX\nA-->click;style A fill:#f00,stroke:red;accDescr {};\n;\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow s\n    X\n    A --> click;style A fill: #f00, stroke: red;accDescr {};\n    ;\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: spacing kept where a flow gets another member before its semicolon",
    input:
      'agentflow-beta TB\nflow s\nA-->click;style A fill:#f00,stroke:red;accDescr {};\nX\n;\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow s\n    A --> click;style A fill:#f00,stroke:red;accDescr {};\n    X\n    ;\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: spacing where a flow that closes first holds the semicolon",
    input:
      'agentflow-beta TB\nflow s\nflow t\n;\nend\nA-->click;style A fill:#f00,stroke:red;accDescr {};\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow s\n    flow t\n      ;\n    end\n    A --> click;style A fill: #f00, stroke: red;accDescr {};\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: spacing where a global holds the semicolon",
    input:
      'agentflow-beta TB\nglobal\n;\nend\nflow s\nA-->click;style A fill:#f00,stroke:red;accDescr {};\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  global\n    ;\n  end\n  flow s\n    A --> click;style A fill: #f00, stroke: red;accDescr {};\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: spacing in a flow whose id is a semicolon",
    input:
      'agentflow-beta TB\nflow ";"\nA-->click;style A fill:#f00,stroke:red;accDescr {};\nend\n',
    output:
      'agentflow-beta TB\n  flow ";"\n    A --> click;style A fill: #f00, stroke: red;accDescr {};\n  end\n',
  },
  {
    name: "agentflow: spacing kept after the member hasOwnProperty",
    input:
      'agentflow-beta TB\nflow s\n;\nhasOwnProperty-->click;style A fill:#f00,stroke:red;accDescr {};\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow s\n    ;\n    hasOwnProperty --> click;style A fill:#f00,stroke:red;accDescr {};\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: a global line is spaced where its semicolon ends the header",
    input:
      'agentflow-beta TB\nflow f\n;\nX\nend\nflow g\nA-->click;style A fill:#f00,stroke:red;end;global accDescr {};\nX\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow f\n    ;\n    X\n  end\n  flow g\n    A --> click;style A fill: #f00, stroke: red; end;global accDescr {};\n    X\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: a flow line is spaced where its semicolon ends a header",
    input:
      "agentflow-beta TB\nflow o\nA-->click;style A fill:#f00,stroke:red;flow f accDescr {};\nX\nend\nend\n",
    output:
      "agentflow-beta TB\n  flow o\n    A --> click;style A fill: #f00, stroke: red;flow f accDescr {};\n      X\n    end\n  end\n",
  },
  {
    name: "agentflow: a global line keeps its spacing where its semicolon follows a separator and an empty block",
    input:
      'agentflow-beta TB\nflow f\n;\nX\nend\nflow g\nA-->click;style A fill:#f00,stroke:red;end;global;accDescr {};\nX\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow f\n    ;\n    X\n  end\n  flow g\n    A --> click;style A fill:#f00,stroke:red; end;global;accDescr {};\n    X\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: spacing kept where an accDescr value gives a flow a semicolon",
    input:
      'agentflow-beta TB\nflow s["s"]\naccDescr: ;\nX\nend\nglobal\nA-->click;style A fill:#f00,stroke:red;accDescr {};\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow s["s"]\n    accDescr: ;\n    X\n  end\n  global\n    A --> click;style A fill:#f00,stroke:red;accDescr {};\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: spacing kept where an accTitle value gives a flow a semicolon",
    input:
      'agentflow-beta TB\nflow s["s"]\naccTitle: ;\nX\nend\nglobal\nA-->click;style A fill:#f00,stroke:red;accDescr {};\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow s["s"]\n    accTitle: ;\n    X\n  end\n  global\n    A --> click;style A fill:#f00,stroke:red;accDescr {};\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: spacing kept where an accDescr block gives a flow a semicolon",
    input:
      'agentflow-beta TB\nflow s["s"]\naccDescr {;}\nX\nend\nglobal\nA-->click;style A fill:#f00,stroke:red;accDescr {};\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow s["s"]\n    accDescr: ;\n    X\n  end\n  global\n    A --> click;style A fill:#f00,stroke:red;accDescr {};\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: spacing kept where a connector name gives a flow a semicolon",
    input:
      'agentflow-beta TB\nflow s["s"]\nconnector ";"\nX\nend\nglobal\nA-->click;style A fill:#f00,stroke:red;accDescr {};\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow s["s"]\n    connector ";"\n    X\n  end\n  global\n    A --> click;style A fill:#f00,stroke:red;accDescr {};\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: spacing kept where a nested flow name gives a flow a semicolon",
    input:
      'agentflow-beta TB\nflow s["s"]\nflow ";"\nend\nX\nend\nglobal\nA-->click;style A fill:#f00,stroke:red;accDescr {};\nend\n',
    output:
      'agentflow-beta TB\n  flow s["s"]\n    flow ";"\n    end\n    X\n  end\n  global\n    A --> click;style A fill:#f00,stroke:red;accDescr {};\n  end\n',
  },
  {
    name: "agentflow: spacing kept where a later flow of the same id gives another member and then a semicolon",
    input:
      'agentflow-beta TB\nflow s\nA-->click;style A fill:#f00,stroke:red;accDescr {};\nend\nflow s\nX\n;\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow s\n    A --> click;style A fill:#f00,stroke:red;accDescr {};\n  end\n  flow s\n    X\n    ;\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: a global is spaced where another global gives the semicolon",
    input:
      'agentflow-beta TB\nflow F\n;\nend\nglobal\n;\nend\nglobal\nA-->click;style A fill:#f00,stroke:red;accDescr {};\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow F\n    ;\n  end\n  global\n    ;\n  end\n  global\n    A --> click;style A fill: #f00, stroke: red;accDescr {};\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: a flow keeps its spacing beside a global line that loses its semicolon",
    input:
      'agentflow-beta TB\nflow F\nA-->click;style A fill:#f00,stroke:red;accDescr {};\nend\nglobal\nA-->click;style A fill:red;B:[ #z];;accDescr {d}\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow F\n    A --> click;style A fill:#f00,stroke:red;accDescr {};\n  end\n  global\n    A --> click;style A fill: red;B:[#z];;accDescr: d\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: a flow below a global line that gets a semicolon is spaced",
    input:
      "agentflow-beta TB\nglobal\nA-->click;style A fill:#f00,stroke:red;accDescr {};\nend\nflow F\nA-->click;style A fill:#f00,stroke:red;accDescr {};\nend\n",
    output:
      "agentflow-beta TB\n  global\n    A --> click;style A fill: #f00, stroke: red;accDescr {};\n  end\n  flow F\n    A --> click;style A fill: #f00, stroke: red;accDescr {};\n  end\n",
  },
  {
    name: "agentflow: a split that would ignore a semicolon of a flow keeps the line",
    input:
      'agentflow-beta TB\nflow F\nA[style:#x];; accDescr {%%{b}%%d} connector #x;\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow F\n    A["style:#x"];; accDescr {%%{b}%%d} connector #x;\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: a split that would ignore a semicolon of a global keeps the line",
    input:
      'agentflow-beta TB\nflow F\n;\nend\nglobal\nA[style:#x];; accDescr {%%{b}%%d} connector #x;\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow F\n    ;\n  end\n  global\n    A["style:#x"];; accDescr {%%{b}%%d} connector #x;\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: a split that keeps the semicolon of a flow splits the line",
    input:
      'agentflow-beta TB\nflow F\nA[style:#x];; accDescr {d} connector #x;\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow F\n    A["style:#x"]\n    ;\n    accDescr: d\n    connector #x\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: a split that ignores a semicolon that the flow already has splits the line",
    input:
      'agentflow-beta TB\nflow F\n;\nA[style:#x];; accDescr {%%{b}%%d} connector #x;\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow F\n    ;\n    A[style:#x];; accDescr: %%{b}%%d\n    connector #x\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: a split that would read a semicolon into a flow keeps the line",
    input:
      'agentflow-beta TB\nflow F\nstyle A fill:#f00,stroke:red;accDescr {%%{b}%%d} B;accDescr {};\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow F\n    style A fill:#f00,stroke:red;accDescr {%%{b}%%d} B;accDescr {};\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: a split that would read a semicolon into a global keeps the line",
    input:
      'agentflow-beta TB\nflow F\n;\nend\nglobal\nstyle A fill:#f00,stroke:red;accDescr {%%{b}%%d} B;accDescr {};\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow F\n    ;\n  end\n  global\n    style A fill:#f00,stroke:red;accDescr {%%{b}%%d} B;accDescr {};\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: a global keeps the empty statement that takes a semicolon from a flow",
    input:
      'agentflow-beta TB\nflow F\n;\nend\nglobal\nA-->click;classDef k fill:#f00,stroke:red;style A fill:red;B:[ #z];;accDescr {d};\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow F\n    ;\n  end\n  global\n    A --> click;classDef k fill:#f00,stroke:red;style A fill:red;B:[ #z];;accDescr: d;\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: a global drops the empty statement where no flow lists a semicolon",
    input:
      "agentflow-beta TB\nflow F\nX\nend\nglobal\nA-->click;classDef k fill:#f00,stroke:red;style A fill:red;B:[ #z];;accDescr {d};\nend\n",
    output:
      "agentflow-beta TB\n  flow F\n    X\n  end\n  global\n    A --> click;classDef k fill: #f00, stroke: red;style A fill: red;B:[#z];;accDescr: d;\n  end\n",
  },
  {
    name: "agentflow: a global drops the empty statement beside another that gives a semicolon",
    input:
      'agentflow-beta TB\nflow F\n;\nend\nglobal\n;\nA-->click;classDef k fill:#f00,stroke:red;style A fill:red;B:[ #z];;accDescr {d};\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow F\n    ;\n  end\n  global\n    ;\n    A --> click;classDef k fill: #f00, stroke: red;style A fill: red;B:[#z];;accDescr: d;\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: a global keeps the first of two empty statements that the line rule can ignore",
    input:
      'agentflow-beta TB\nflow F\n;\nend\nglobal\nA-->click;classDef k fill:#f00,stroke:red;style A fill:red;B:[ #z];;accDescr {d};\nA-->click;classDef k fill:#f00,stroke:red;style A fill:red;B:[ #z];;accDescr {d};\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow F\n    ;\n  end\n  global\n    A --> click;classDef k fill:#f00,stroke:red;style A fill:red;B:[ #z];;accDescr: d;\n    A --> click;classDef k fill: #f00, stroke: red;style A fill: red;B:[#z];;accDescr: d;\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: a global keeps the first of two empty statements that spacing lets the line rule ignore",
    input:
      'agentflow-beta TB\nflow F\n;\nend\nglobal\nA-->click;style A fill:red;B:[ #z];;accDescr {d}\nA-->click;style A fill:red;B:[ #z];;accDescr {d}\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow F\n    ;\n  end\n  global\n    A --> click;style A fill: red;B:[ #z];;accDescr: d\n    A --> click;style A fill: red;B:[#z];;accDescr: d\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: a global drops the empty statement before one on a line of its own",
    input:
      'agentflow-beta TB\nflow F\n;\nend\nglobal\nA-->click;classDef k fill:#f00,stroke:red;style A fill:red;B:[ #z];;accDescr {d};\n;\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow F\n    ;\n  end\n  global\n    A --> click;classDef k fill: #f00, stroke: red;style A fill: red;B:[#z];;accDescr: d;\n    ;\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: a global drops the empty statement before one on a line that is split",
    input:
      'agentflow-beta TB\nflow F\n;\nend\nglobal\nA-->click;classDef k fill:#f00,stroke:red;style A fill:red;B:[ #z];;accDescr {d};\nstyle B fill: red;B["#1"];;\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow F\n    ;\n  end\n  global\n    A --> click;classDef k fill: #f00, stroke: red;style A fill: red;B:[#z];;accDescr: d;\n    style B fill: red\n    B["#1"]\n    ;\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: a global drops the empty statement before a line where one of two stays",
    input:
      'agentflow-beta TB\nflow F\n;\nend\nglobal\nA-->click;classDef k fill:#f00,stroke:red;style A fill:red;B:[ #z];;accDescr {d};\nA-->click;classDef k fill:#f00,stroke:red;style A fill:red;B:[ #z];;;accDescr {d};\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow F\n    ;\n  end\n  global\n    A --> click;classDef k fill: #f00, stroke: red;style A fill: red;B:[#z];;accDescr: d;\n    A --> click;classDef k fill: #f00, stroke: red;style A fill: red;B:[#z];;;accDescr: d;\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: a global drops the empty statement before a line that is printed as written",
    input:
      'agentflow-beta TB\nflow F\n;\nend\nglobal\nA-->click;classDef k fill:#f00,stroke:red;style A fill:red;B:[ #z];;accDescr {d};\nA-->click;classDef k fill:#f00,stroke:red;style A fill:red;B:[ #z];;;accDescr {d}\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow F\n    ;\n  end\n  global\n    A --> click;classDef k fill: #f00, stroke: red;style A fill: red;B:[#z];;accDescr: d;\n    A-->click;classDef k fill:#f00,stroke:red;style A fill:red;B:[ #z];;;accDescr {d}\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: a global drops the empty statement before a line that keeps its own spacing",
    input:
      'agentflow-beta TB\nflow F\n;\nend\nglobal\nA-->click;classDef k fill:#f00,stroke:red;style A fill:red;B:[ #z];;accDescr {d};\nA-->click;classDef k fill:#f00,stroke:red;style A fill:red;B:[ #z];;accDescr {d};%%{wrap: ;}%%\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow F\n    ;\n  end\n  global\n    A --> click;classDef k fill: #f00, stroke: red;style A fill: red;B:[#z];;accDescr: d;\n    A --> click;classDef k fill:#f00,stroke:red;style A fill:red;B:[ #z];;accDescr: d;%%{wrap: ;}%%\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: spacing where a later flow of the same id holds the semicolon",
    input:
      'agentflow-beta TB\nflow s\nA-->click;style A fill:#f00,stroke:red;accDescr {};\nend\nflow s\n;\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow s\n    A --> click;style A fill: #f00, stroke: red;accDescr {};\n  end\n  flow s\n    ;\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: spacing where a later flow of the same id lists a held member and then a semicolon",
    input:
      'agentflow-beta TB\nflow s\nA-->click;style A fill:#f00,stroke:red;accDescr {};\nend\nflow s\nA\n;\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow s\n    A --> click;style A fill: #f00, stroke: red;accDescr {};\n  end\n  flow s\n    A\n    ;\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: spacing where a later nested flow of the same id holds the semicolon",
    input:
      'agentflow-beta TB\nflow s\nA-->click;style A fill:#f00,stroke:red;accDescr {};\nend\nflow u\nflow s\n;\nend\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow s\n    A --> click;style A fill: #f00, stroke: red;accDescr {};\n  end\n  flow u\n    flow s\n      ;\n    end\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: spacing kept where a later flow of the same id gives another member first",
    input:
      'agentflow-beta TB\nflow s\nA-->click;style A fill:#f00,stroke:red;accDescr {};\nend\nflow s\nX\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow s\n    A --> click;style A fill:#f00,stroke:red;accDescr {};\n  end\n  flow s\n    X\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: spacing kept where a flow between two of the same id holds the semicolon",
    input:
      'agentflow-beta TB\nflow s\nA-->click;style A fill:#f00,stroke:red;accDescr {};\nend\nflow t\n;\nend\nflow s\n;\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow s\n    A --> click;style A fill:#f00,stroke:red;accDescr {};\n  end\n  flow t\n    ;\n  end\n  flow s\n    ;\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: spacing where a flow already lists the vertex that stands before its semicolon",
    input:
      'agentflow-beta TB\nflow s\nA-->click;style A fill:#f00,stroke:red;accDescr {};\nA\n;\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow s\n    A --> click;style A fill: #f00, stroke: red;accDescr {};\n    A\n    ;\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: spacing where an earlier flow holds the vertex that stands before a semicolon",
    input:
      'agentflow-beta TB\nflow t\nX\nend\nflow s\nA-->click;style A fill:#f00,stroke:red;accDescr {};\nX\n;\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow t\n    X\n  end\n  flow s\n    A --> click;style A fill: #f00, stroke: red;accDescr {};\n    X\n    ;\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: spacing where a blank connector name stands before the semicolon of a flow",
    input:
      'agentflow-beta TB\nflow s\nA-->click;style A fill:#f00,stroke:red;accDescr {};\nconnector " "\n;\nend\nflow ";"\nend\n',
    output:
      'agentflow-beta TB\n  flow s\n    A --> click;style A fill: #f00, stroke: red;accDescr {};\n    connector " "\n    ;\n  end\n  flow ";"\n  end\n',
  },
  {
    name: "agentflow: U+2028 before a dropped semicolon, a no-break space, and a comment",
    input: 'agentflow-beta TB\nA["style:#x"]-->\u2028B;\u00a0%% c\n',
    output: 'agentflow-beta TB\n  A["style:#x"] --> B %% c\n',
  },
  {
    name: "agentflow: a blank connector name before a dropped semicolon, a no-break space, and a comment",
    input: "agentflow-beta TB\nconnector \u00a0  ;\u00a0%% c\nB\n",
    output: "agentflow-beta TB\n  connector \u00a0 %% c\n  B\n",
  },
  {
    name: "agentflow: spaces before an ignored semicolon that a directive ending the line follows",
    input: "agentflow-beta TB\nA[style:#x]; connector x  ; %%{y}%%  \n",
    output: "agentflow-beta TB\n  A[style:#x]; connector x; %%{y}%%\n",
  },
  {
    name: "agentflow: spaces before an ignored semicolon that a directive closing the line touches",
    input: "agentflow-beta TB\nA[style:#x]; connector x  ;%%{y}%%  \n",
    output: "agentflow-beta TB\n  A[style:#x]; connector x;%%{y}%%\n",
  },
  {
    name: "agentflow: spaces before an ignored semicolon that two touching directives closing the line touch",
    input: "agentflow-beta TB\nA[style:#x]; connector x  ;%%{y}%%%%{z}%%  \n",
    output: "agentflow-beta TB\n  A[style:#x]; connector x;%%{y}%%%%{z}%%\n",
  },
  {
    name: "agentflow: spaces before an ignored semicolon that a directive closing the line touches, after a flow name",
    input: "agentflow-beta TB\nA[style:#x]; flow x  ;%%{y}%%  \nend\n",
    output: "agentflow-beta TB\n  A[style:#x]; flow x;%%{y}%%\n  end\n",
  },
  {
    name: "agentflow: spaces before an ignored semicolon after a directive and end that a directive ending the line follows",
    input:
      "agentflow-beta TB\nA[style:#x]; connector %%{x}%%end  ; %%{y}%%  \n",
    output: "agentflow-beta TB\n  A[style:#x]; connector %%{x}%%end; %%{y}%%\n",
  },
  {
    name: "agentflow: no space after a click and an empty string in a flow name before a directive line",
    input:
      'agentflow-beta TB\nA-->click;style A fill: red;B:[#z];%%{x\u2028}%% flow click "";  \n%%{wrap}%%\nB\nend\n',
    output:
      'agentflow-beta TB\n  A --> click;style A fill: red;B:[#z];%%{x\u2028}%% flow click "";\n    %%{wrap}%%\n    B\n  end\n',
  },
  {
    name: "agentflow: a flow name that would read its semicolon after a description block without a directive",
    input:
      "agentflow-beta TB\nA[style:#x]; accDescr {d} flow #x;  \nend;C[style:#z];;D\n",
    output:
      'agentflow-beta TB\n  A["style:#x"]\n  accDescr: d\n  flow #x  \nend;C[style:#z];;D\n',
  },
  {
    name: "agentflow: a connector name that would read its semicolon after two statements split from a description block",
    input:
      "agentflow-beta TB\nglobal\nA-->click;style A fill:#f00,stroke:red;accDescr {%%{b}%%d} B; connector #x;  \nend\n",
    output:
      "agentflow-beta TB\n  global\n    A --> click;style A fill: #f00, stroke: red\n    accDescr: %%{b}%% d\n    B\n    connector #x\n  end\n",
  },
  {
    name: "agentflow: no space after a click and an empty string in a flow name before an empty description block line",
    input:
      'agentflow-beta TB\nA-->click;style A fill: red;B:[#z];%%{x\u2028}%% flow click "";  \naccDescr {}\nB\nend\n',
    output:
      'agentflow-beta TB\n  A --> click;style A fill: red;B:[#z];%%{x\u2028}%% flow click "";\n    accDescr {}\n    B\n  end\n',
  },
  {
    name: "agentflow: a separator before a split description block in a flow becomes a line break",
    input:
      "agentflow-beta TB\nflow s\nA-->click;style A fill:#f00,stroke:red;accDescr {%%{b}%%d} B;\nend\n",
    output:
      "agentflow-beta TB\n  flow s\n    A --> click;style A fill: #f00, stroke: red\n    accDescr: %%{b}%% d\n    B\n  end\n",
  },
  {
    name: "agentflow: a semicolon that a click id would take after a description block",
    input:
      "agentflow-beta TB\nA[style:#x]; accDescr {%%{b}%%d} flow click x;  \nend;C[style:#z];;D\n",
    output:
      'agentflow-beta TB\n  A["style:#x"]\n  accDescr: %%{b}%% d\n  flow click x  \nend;C[style:#z];;D\n',
  },
  {
    name: "agentflow: a semicolon that a moved flow name of a click and an empty string would take",
    input:
      'agentflow-beta TB\nA[style:#x]; flow click "";  \nend;C[style:#z];;D\n',
    output:
      'agentflow-beta TB\n  A["style:#x"]\n  flow click ""  \nend;C[style:#z];;D\n',
  },
  {
    name: "agentflow: a label over lines on a line that ends in U+00A0 after a style",
    input:
      "agentflow-beta TB\nconnector c [\nT\n]; classDef k fill:red\u00a0\n",
    output:
      "agentflow-beta TB\n  connector c [\nT\n]; classDef k fill:red\u00a0\n",
  },
  {
    name: "agentflow: a shape label over lines on a line that ends in U+00A0 after a style",
    input: "agentflow-beta TB\nA[\nT\n]; classDef c fill:red\u00a0\n",
    output: "agentflow-beta TB\n  A[\nT\n]; classDef c fill:red\u00a0\n",
  },
  {
    name: "agentflow: U+00A0 before a comment that holds a `#` and a `;` after a style",
    input: "agentflow-beta TB\nA[style:]-->B\u00a0%% #x;\n",
    output: "agentflow-beta TB\n  A[style:] --> B %% #x;\n",
  },
  {
    name: "agentflow: a dropped semicolon and a directive after a name of several parts at the end of the text",
    input: "agentflow-beta TB\nconnector I click F x ;%%{x}%%",
    output: "agentflow-beta TB\n  connector I click F x %%{x}%%\n",
  },
  {
    name: "agentflow: U+2028 between a dropped semicolon and a directive after a name of several parts",
    input: "agentflow-beta TB\nconnector I click F x ;\u2028%%{x}%%\n",
    output: "agentflow-beta TB\n  connector I click F x %%{x}%%\n",
  },
  {
    name: "agentflow: U+2029 between a dropped semicolon and a directive after a name of several parts",
    input: "agentflow-beta TB\nconnector I click F x ;\u2029%%{x}%%\n",
    output: "agentflow-beta TB\n  connector I click F x %%{x}%%\n",
  },
  {
    name: "agentflow: spaces after a name of several parts at the end of the text",
    input: "agentflow-beta TB\nconnector I click F x  ",
    output: "agentflow-beta TB\n  connector I click F x\n",
  },
  {
    name: "agentflow: spaces after a click id at the end of the text",
    input: "agentflow-beta TB\nconnector click F  ",
    output: "agentflow-beta TB\n  connector click F\n",
  },
  {
    name: "agentflow: a no-break space and spaces after a name of several parts at the end of a line",
    input: "agentflow-beta TB\nconnector I click F x \u00a0 \n",
    output: "agentflow-beta TB\n  connector I click F x \u00a0\n",
  },
  {
    name: "agentflow: U+2028 after spaces after a name of several parts",
    input: "agentflow-beta TB\nconnector I click F x  \u2028  \n",
    output: "agentflow-beta TB\n  connector I click F x  \u2028\n",
  },
  {
    name: "agentflow: U+2029 after spaces after a name of several parts",
    input: "agentflow-beta TB\nconnector I click F x  \u2029  \n",
    output: "agentflow-beta TB\n  connector I click F x  \u2029\n",
  },
]
