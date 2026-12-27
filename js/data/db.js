// The only file that talks to IndexedDB.
let db;

// A different name opens a completely separate database (used later for testing).
export function openDatabase(name = "habit-tracker") {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(name, 1);
    request.onupgradeneeded = () => {
      const fresh = request.result;
      fresh.createObjectStore("habits", { keyPath: "id" });
      fresh.createObjectStore("categories", { keyPath: "id" });
      fresh.createObjectStore("days", { keyPath: "date" });
      fresh.createObjectStore("settings", { keyPath: "key" });
    };
    request.onsuccess = () => { db = request.result; db.onversionchange = () => db.close(); resolve(); };
    request.onerror = () => reject(request.error);
  });
}

// Finishes only once the change is really stored.
function run(store, mode, action) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(store, mode);
    const request = action(transaction.objectStore(store));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onabort = () => reject(transaction.error);
  });
}

export const getAll = (store) => run(store, "readonly", (s) => s.getAll());
export const save = (store, record) => run(store, "readwrite", (s) => s.put(record));
export const remove = (store, id) => run(store, "readwrite", (s) => s.delete(id));

export const STORES = ["habits", "categories", "days", "settings"];

// Replaces everything in one step: either all of it is saved or nothing changes.
export function replaceAll(data) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES, "readwrite");
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error);
    try {
      for (const name of STORES) {
        const store = transaction.objectStore(name);
        store.clear();
        (data[name] ?? []).forEach((record) => store.put(record));
      }
    } catch (error) {
      transaction.abort();
      reject(error);
    }
  });
}
