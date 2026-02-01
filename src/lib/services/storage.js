import { promises as fs } from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const DOCUMENTS_FILE = path.join(DATA_DIR, 'documents.json');
const QUERIES_FILE = path.join(DATA_DIR, 'queries.json');

async function ensureDataDir() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
  } catch (e) {}
}

// Documents
async function readDocuments() {
  await ensureDataDir();
  try {
    const data = await fs.readFile(DOCUMENTS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (e) {
    return { documents: [] };
  }
}

async function writeDocuments(data) {
  await ensureDataDir();
  await fs.writeFile(DOCUMENTS_FILE, JSON.stringify(data, null, 2));
}

export async function addDocument(doc) {
  const data = await readDocuments();
  
  const document = {
    id: Date.now().toString(),
    ...doc,
    createdAt: new Date().toISOString(),
  };
  
  data.documents.push(document);
  await writeDocuments(data);
  return document;
}

export async function getDocuments() {
  const data = await readDocuments();
  return data.documents;
}

export async function getDocument(id) {
  const data = await readDocuments();
  return data.documents.find(d => d.id === id);
}

export async function updateDocument(id, updates) {
  const data = await readDocuments();
  const doc = data.documents.find(d => d.id === id);
  if (doc) {
    Object.assign(doc, updates, { updatedAt: new Date().toISOString() });
    await writeDocuments(data);
  }
  return doc;
}

export async function deleteDocument(id) {
  const data = await readDocuments();
  data.documents = data.documents.filter(d => d.id !== id);
  await writeDocuments(data);
}

// Query history
export async function saveQuery(question, answer, sources) {
  await ensureDataDir();
  let data;
  try {
    const file = await fs.readFile(QUERIES_FILE, 'utf-8');
    data = JSON.parse(file);
  } catch (e) {
    data = { queries: [] };
  }
  
  data.queries.unshift({
    id: Date.now().toString(),
    question,
    answer,
    sources,
    createdAt: new Date().toISOString(),
  });
  
  data.queries = data.queries.slice(0, 100);
  await fs.writeFile(QUERIES_FILE, JSON.stringify(data, null, 2));
}

export async function getQueryHistory() {
  await ensureDataDir();
  try {
    const file = await fs.readFile(QUERIES_FILE, 'utf-8');
    return JSON.parse(file).queries;
  } catch (e) {
    return [];
  }
}
