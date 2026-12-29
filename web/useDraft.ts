import { useEffect, useRef, useState } from "react";
import { recoverDraft, reconcile, type Draft } from "../domain/progress.js";
import { api, remoteDraft, RequestError, type Remote } from "./api.js";
import { readDraft, writeDraft } from "./local.js";

export function useDraft(guest: string, exercise: string, starter: string) {
  const [code, setCode] = useState<string>();
  const [status, setStatus] = useState("Recovering draft…");
  const [conflict, setConflict] = useState<Remote | null>();
  const [retry, setRetry] = useState(0);
  const blocked = useRef(false);
  const needsRead = useRef(false);
  const [failed, setFailed] = useState(false);
  const current = useRef<Draft | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const saves = useRef(Promise.resolve());
  const path = "drafts/" + exercise;
  const active = useRef(true);
  const localWrites = useRef(Promise.resolve());

  function persist(draft: Draft) {
    const writing = localWrites.current.then(() => writeDraft(draft));
    localWrites.current = writing
      .then(() => undefined)
      .catch(() => {
        if (active.current) setStatus("Local save failed. Keep this tab open.");
      });
    return writing;
  }
  function sync() {
    saves.current = saves.current.then(async () => {
      if (needsRead.current && active.current) {
        try {
          const remote = await api(path, remoteDraft.nullable());
          const local = current.current;
          if (!local || !active.current) return;
          needsRead.current = false;
          setFailed(false);
          const decision = reconcile(local, remote);
          if (decision === "conflict") {
            blocked.current = true;
            setConflict(remote);
            setStatus("Draft conflict");
            return;
          }
          if (decision === "remote" && remote) {
            const next = {
              ...local,
              source: remote.source,
              revision: remote.revision,
              dirty: false,
            };
            current.current = next;
            setCode(next.source);
            setStatus("Draft restored");
            await persist(next);
            return;
          }
          setStatus("Connected");
        } catch {
          setStatus("Could not recover the draft. Retry when connected.");
          setFailed(true);
          return;
        }
      }
      const sent = current.current;
      if (!sent?.dirty || !active.current || blocked.current) return;
      try {
        const saved = await api(
          path,
          remoteDraft,
          { source: sent.source, revision: sent.revision },
          "PUT",
        );
        const latest = current.current;
        if (!latest || !active.current) return;
        const next = {
          ...latest,
          revision: saved.revision,
          dirty: latest.source !== saved.source,
        };
        current.current = next;
        await persist(next);
        if (active.current && !next.dirty) {
          setStatus("Saved " + new Date(saved.savedAt).toLocaleTimeString());
          setFailed(false);
        }
      } catch (error) {
        if (!active.current) return;
        if (error instanceof RequestError && error.status === 409) {
          try {
            const other = await api(path, remoteDraft.nullable());
            blocked.current = true;
            setConflict(other);
            setStatus("Draft conflict");
            return;
          } catch {
            setStatus("Could not retrieve the other version.");
          }
        } else setStatus("Sync failed. Retry when connected.");
        setFailed(true);
      }
    });
  }
  function edit(value: string) {
    if (!current.current) return;
    const next = {
      ...current.current,
      source: value,
      dirty: true,
      savedAt: Date.now(),
    };
    current.current = next;
    setCode(value);
    setStatus("Saving…");
    void persist(next).catch(() => setFailed(true));
    clearTimeout(timer.current);
    if (!blocked.current) timer.current = setTimeout(sync, 550);
  }
  function resolveConflict(keepLocal: boolean) {
    const old = current.current;
    if (!old) return;
    const next = {
      ...old,
      source: keepLocal ? old.source : (conflict?.source ?? starter),
      revision: conflict?.revision ?? 0,
      dirty: keepLocal,
      savedAt: Date.now(),
    };
    current.current = next;
    setCode(next.source);
    setConflict(undefined);
    blocked.current = false;
    setFailed(false);
    setStatus(keepLocal ? "Saving…" : "Server version restored");
    void persist(next).catch(() => setFailed(true));
    if (keepLocal) setRetry((value) => value + 1);
  }
  useEffect(() => {
    active.current = true;
    const abort = { cancelled: false };
    async function recover() {
      const [stored, server] = await Promise.allSettled([
        readDraft(guest, exercise),
        api(path, remoteDraft.nullable()),
      ]);
      if (abort.cancelled) return;
      const local =
        stored.status === "fulfilled"
          ? recoverDraft(stored.value, guest, exercise)
          : null;
      const remote = server.status === "fulfilled" ? server.value : null;
      const corrupted =
        stored.status === "fulfilled" && stored.value !== undefined && !local;
      const decision =
        server.status === "rejected" ? "local" : reconcile(local, remote);
      const chosen = decision === "remote" ? remote : local;
      const next: Draft = {
        schema: 1,
        guest,
        exercise,
        source: chosen?.source ?? starter,
        revision: chosen?.revision ?? 0,
        dirty: decision !== "remote" && !!local?.dirty,
        savedAt: Date.now(),
      };
      current.current = next;
      setCode(next.source);
      if (decision === "conflict") {
        blocked.current = true;
        setConflict(remote);
        setStatus("Draft conflict");
        return;
      }
      if (server.status === "rejected") {
        needsRead.current = true;
        setFailed(true);
        setStatus("Offline. Check your saved draft before syncing.");
        return;
      }
      if (stored.status === "rejected") setStatus("Local storage unavailable.");
      else if (corrupted)
        setStatus(
          "Invalid local draft recovered from " +
            (remote ? "server" : "starter") +
            ".",
        );
      else setStatus(chosen ? "Draft restored" : "Starter code");
      if (remote && decision === "remote")
        void persist(next).catch(() => setFailed(true));
      if (next.dirty) setRetry((value) => value + 1);
    }
    void recover();
    return () => {
      abort.cancelled = true;
      active.current = false;
      clearTimeout(timer.current);
    };
  }, [guest, exercise, starter, path]);
  useEffect(() => {
    if (retry) sync();
  }, [retry]);
  return {
    code,
    status,
    conflict,
    failed,
    edit,
    resolveConflict,
    retry: () => setRetry((value) => value + 1),
  };
}
