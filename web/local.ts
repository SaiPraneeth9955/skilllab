import type { Draft } from "../domain/progress.js";

function open() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("skilllab", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("drafts");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () =>
      reject(new Error("Another tab is using an older storage version."));
  });
}
async function access(key: string, value?: Draft) {
  const db = await open();
  try {
    return await new Promise<unknown>((resolve, reject) => {
      const tx = db.transaction("drafts", value ? "readwrite" : "readonly");
      const store = tx.objectStore("drafts");
      const request = value ? store.put(value, key) : store.get(key);
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}
export const readDraft = (guest: string, exercise: string) =>
  access(guest + "/" + exercise);
export const writeDraft = (value: Draft) =>
  access(value.guest + "/" + value.exercise, value);
