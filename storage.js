/**
 * DIGITAL DECAY — INDEXEDDB LOCAL STORAGE ENGINE
 * Stores captured JPG blobs, metadata, and auto-incrementing IMG_XXXX counters locally.
 */

const DecayStorage = (() => {
  const DB_NAME = 'DigitalDecayDB';
  const DB_VERSION = 1;
  const STORE_NAME = 'photos';
  const COUNTER_KEY = 'digital_decay_seq_counter';

  let dbInstance = null;

  function openDB() {
    if (dbInstance) return Promise.resolve(dbInstance);

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, {
            keyPath: 'id',
            autoIncrement: true
          });
          store.createIndex('createdAt', 'createdAt', { unique: false });
        }
      };

      request.onsuccess = (event) => {
        dbInstance = event.target.result;
        resolve(dbInstance);
      };

      request.onerror = (event) => {
        reject(event.target.error);
      };
    });
  }

  function getNextSequenceNumber() {
    const current = parseInt(localStorage.getItem(COUNTER_KEY) || '1', 10);
    return current;
  }

  function incrementSequenceNumber() {
    const next = getNextSequenceNumber() + 1;
    localStorage.setItem(COUNTER_KEY, String(next));
    return next;
  }

  function formatFilename(seqNum) {
    return `IMG_${String(seqNum).padStart(4, '0')}.JPG`;
  }

  async function savePhoto({ blob, dataUrl, filename, filterName, filterCategory, timestamp }) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const record = {
        filename,
        filterName,
        filterCategory,
        timestamp,
        createdAt: Date.now(),
        blob: blob || null,
        dataUrl
      };

      const req = store.add(record);
      req.onsuccess = () => {
        incrementSequenceNumber();
        resolve({ ...record, id: req.result });
      };
      req.onerror = () => reject(req.error);
    });
  }

  async function getAllPhotos() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();

      req.onsuccess = () => {
        // Sort newest first
        const items = (req.result || []).sort((a, b) => b.createdAt - a.createdAt);
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async function deletePhoto(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(id);

      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  }

  async function triggerDownload(source, filename) {
    let blob = source instanceof Blob ? source : null;

    if (!blob) {
      const response = await fetch(source);
      blob = await response.blob();
    }

    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }

  return {
    openDB,
    getNextSequenceNumber,
    formatFilename,
    savePhoto,
    getAllPhotos,
    deletePhoto,
    triggerDownload
  };
})();
