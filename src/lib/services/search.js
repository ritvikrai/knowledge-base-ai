// Simple vector search implementation
// For production, use Pinecone, Weaviate, or pgvector

export function cosineSimilarity(vecA, vecB) {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

export function searchByEmbedding(queryEmbedding, documents, topK = 5) {
  const scored = documents
    .filter(doc => doc.embedding)
    .map(doc => ({
      ...doc,
      score: cosineSimilarity(queryEmbedding, doc.embedding),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);

  return scored;
}

export function searchByKeywords(query, documents, topK = 5) {
  const queryTerms = query.toLowerCase().split(/\s+/);
  
  const scored = documents.map(doc => {
    const content = `${doc.title} ${doc.content} ${(doc.tags || []).join(' ')}`.toLowerCase();
    const matches = queryTerms.filter(term => content.includes(term)).length;
    const score = matches / queryTerms.length;
    return { ...doc, score };
  })
  .filter(doc => doc.score > 0)
  .sort((a, b) => b.score - a.score)
  .slice(0, topK);

  return scored;
}

export function hybridSearch(queryEmbedding, query, documents, topK = 5) {
  // Combine vector and keyword search
  const vectorResults = searchByEmbedding(queryEmbedding, documents, topK * 2);
  const keywordResults = searchByKeywords(query, documents, topK * 2);
  
  // Merge and re-rank
  const combined = new Map();
  
  for (const doc of vectorResults) {
    combined.set(doc.id, { ...doc, vectorScore: doc.score, keywordScore: 0 });
  }
  
  for (const doc of keywordResults) {
    if (combined.has(doc.id)) {
      combined.get(doc.id).keywordScore = doc.score;
    } else {
      combined.set(doc.id, { ...doc, vectorScore: 0, keywordScore: doc.score });
    }
  }
  
  // Calculate final score (weighted average)
  const results = Array.from(combined.values())
    .map(doc => ({
      ...doc,
      score: doc.vectorScore * 0.7 + doc.keywordScore * 0.3,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);

  return results;
}
