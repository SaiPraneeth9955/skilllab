import { useEffect, useRef } from "react";
import { EditorView, basicSetup } from "codemirror";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { javascript } from "@codemirror/lang-javascript";

const languages = { html, css, js: javascript };
export type Language = keyof typeof languages;
export default function Editor({
  language,
  value,
  onEdit,
}: {
  language: Language;
  value: string;
  onEdit: (value: string) => void;
}) {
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
        languages[language](),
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
  }, [language]);
  useEffect(() => {
    const editor = view.current;
    if (editor && editor.state.doc.toString() !== value)
      editor.dispatch({
        changes: { from: 0, to: editor.state.doc.length, insert: value },
      });
  }, [value]);
  return <div className="editor" ref={root} />;
}
