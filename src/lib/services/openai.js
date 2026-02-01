import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function generateEmbedding(text) {
  const response = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: text,
  });
  return response.data[0].embedding;
}

export async function answerQuestion(question, context) {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: `You are a helpful assistant that answers questions based on the provided knowledge base context.
        
Rules:
- Only answer based on the provided context
- If the answer isn't in the context, say so
- Cite which documents you're referencing
- Be concise but thorough

Return JSON:
{
  "answer": "Your answer here",
  "sources": ["document names/ids referenced"],
  "confidence": 0.9,
  "relatedTopics": ["related topics the user might want to explore"]
}`,
      },
      {
        role: 'user',
        content: `Context from knowledge base:\n${context}\n\nQuestion: ${question}`,
      },
    ],
    max_tokens: 1000,
    temperature: 0.3,
  });

  const content = response.choices[0].message.content;
  
  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
  } catch (e) {
    return { answer: content, sources: [], confidence: 0.7 };
  }
  
  return { answer: content, sources: [], confidence: 0.7 };
}

export async function summarizeDocument(content, title) {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: 'Summarize documents concisely. Extract key topics and generate tags.',
      },
      {
        role: 'user',
        content: `Title: ${title}\n\nContent:\n${content.substring(0, 5000)}`,
      },
    ],
    max_tokens: 500,
  });

  return response.choices[0].message.content;
}

export async function extractKeyTopics(content) {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: 'Extract key topics and tags from content. Return as JSON array of strings.',
      },
      {
        role: 'user',
        content: content.substring(0, 3000),
      },
    ],
    max_tokens: 200,
  });

  try {
    const content = response.choices[0].message.content;
    const jsonMatch = content.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
  } catch (e) {}
  
  return [];
}
