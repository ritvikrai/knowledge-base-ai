import { NextResponse } from 'next/server';
import { generateEmbedding, answerQuestion } from '@/lib/services/openai';
import { hybridSearch, searchByKeywords } from '@/lib/services/search';
import { getDocuments, saveQuery } from '@/lib/services/storage';

export async function POST(request) {
  try {
    const { question } = await request.json();

    if (!question || question.length < 3) {
      return NextResponse.json(
        { error: 'Please provide a question' },
        { status: 400 }
      );
    }

    const documents = await getDocuments();

    if (documents.length === 0) {
      return NextResponse.json({
        answer: 'No documents in the knowledge base yet. Please add some documents first.',
        sources: [],
        confidence: 0,
      });
    }

    let relevantDocs;
    let result;

    if (process.env.OPENAI_API_KEY) {
      // Use hybrid search with embeddings
      const queryEmbedding = await generateEmbedding(question);
      relevantDocs = hybridSearch(queryEmbedding, question, documents, 5);

      // Build context from relevant docs
      const context = relevantDocs
        .map(d => `[${d.title}]: ${d.content.substring(0, 1000)}`)
        .join('\n\n---\n\n');

      // Get AI answer
      result = await answerQuestion(question, context);
    } else {
      // Keyword-only search
      relevantDocs = searchByKeywords(question, documents, 5);

      // Simple answer without AI
      if (relevantDocs.length > 0) {
        result = {
          answer: `Based on the documents in your knowledge base, here are relevant sections:\n\n${relevantDocs.map(d => `**${d.title}**: ${d.content.substring(0, 200)}...`).join('\n\n')}`,
          sources: relevantDocs.map(d => d.title),
          confidence: 0.5,
          note: 'Add OPENAI_API_KEY for AI-powered answers',
        };
      } else {
        result = {
          answer: 'No relevant documents found for your question.',
          sources: [],
          confidence: 0,
        };
      }
    }

    // Save query to history
    await saveQuery(question, result.answer, result.sources);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Ask error:', error);
    return NextResponse.json(
      { error: 'Failed to answer question', details: error.message },
      { status: 500 }
    );
  }
}
