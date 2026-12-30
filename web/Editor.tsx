import { useEffect, useRef } from "react";
import { EditorView, basicSetup } from "codemirror";
import {
  HighlightStyle,
  syntaxHighlighting,
  type LanguageSupport,
} from "@codemirror/language";
import { tags } from "@lezer/highlight";

const languages = {
  html: () => import("@codemirror/lang-html").then((module) => module.html()),
  css: () => import("@codemirror/lang-css").then((module) => module.css()),
  js: () =>
    import("@codemirror/lang-javascript").then((module) => module.javascript()),
};
const darkSyntax = HighlightStyle.define([
  { tag: tags.comment, color: "#b1c3c8" },
  { tag: [tags.keyword, tags.tagName], color: "#ffc7a8" },
  { tag: [tags.propertyName, tags.attributeName], color: "#b6d9ff" },
  { tag: [tags.string, tags.number, tags.bool], color: "#ffdf9b" },
  { tag: [tags.className, tags.variableName, tags.typeName], color: "#a9ebdb" },
  { tag: tags.invalid, color: "#ffb5b5", textDecoration: "underline" },
]);
export type Language = keyof typeof languages;
export async function loadEditor(language: Language) {
  const support = await languages[language]();
  return {
    default: (props: EditorProps) => <Editor {...props} support={support} />,
  };
}
type EditorProps = {
  language: Language;
  value: string;
  onEdit: (value: string) => void;
};
function Editor({
  language,
  value,
  onEdit,
  support,
}: EditorProps & { support: LanguageSupport }) {
  const root = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const notify = useRef(onEdit);
  notify.current = onEdit;
  useEffect(() => {
    const editor = new EditorView({
      parent: root.current!,
      doc: value,
      extensions: [
        basicSetup,
        syntaxHighlighting(darkSyntax),
        support,
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({
          "aria-label": language.toUpperCase() + " code",
          "aria-describedby": "keyboard-help",
          spellcheck: "false",
        }),
        EditorView.theme(
          {
            "&": {
              backgroundColor: "#17272e",
              color: "#dbe8e9",
              height: "100%",
            },
            ".cm-gutters": {
              backgroundColor: "#17272e",
              color: "#a8bbbf",
              border: "none",
            },
            ".cm-activeLine,.cm-activeLineGutter": {
              backgroundColor: "#233942",
            },
            ".cm-cursor": { borderLeftColor: "white" },
            ".cm-scroller": {
              fontFamily: "Consolas, monospace",
              fontSize: "16px",
              lineHeight: "1.8",
            },
            ".cm-content": { padding: "16px 0" },
            ".cm-line": { padding: "0 12px" },
          },
          { dark: true },
        ),
        EditorView.updateListener.of((event) => {
          if (event.docChanged) notify.current(event.state.doc.toString());
        }),
      ],
    });
    view.current = editor;
    return () => {
      editor.destroy();
      view.current = null;
    };
  }, [language, support]);
  useEffect(() => {
    const editor = view.current;
    if (editor && editor.state.doc.toString() !== value)
      editor.dispatch({
        changes: { from: 0, to: editor.state.doc.length, insert: value },
      });
  }, [value]);
  return <div className="editor" ref={root} />;
}
