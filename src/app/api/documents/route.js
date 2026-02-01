import { NextResponse } from 'next/server';
import { generateEmbedding, summarizeDocument, extractKeyTopics } from '@/lib/services/openai';
import { addDocument, getDocuments, getDocument, deleteDocument } from '@/lib/services/storage';

export async function POST(request) {
  try {
    const { title, content, type = 'text', url } = await request.json();

    if (!content || content.length < 10) {
      return NextResponse.json(
        { error: 'Please provide document content' },
        { status: 400 }
      );
    }

    let embedding = null;
    let summary = null;
    let tags = [];

    if (process.env.OPENAI_API_KEY) {
      // Generate embedding for vector search
      embedding = await generateEmbedding(content.substring(0, 8000));
      
      // Generate summary and extract tags
      summary = await summarizeDocument(content, title);
      tags = await extractKeyTopics(content);
    } else {
      // Simple tag extraction without AI
      tags = content.toLowerCase()
        .match(/\b[a-z]{4,}\b/g)
        ?.filter((v, i, a) => a.indexOf(v) === i)
        .slice(0, 10) || [];
    }

    const document = await addDocument({
      title: title || 'Untitled Document',
      content,
      type,
      url,
      embedding,
      summary,
      tags,
    });

    return NextResponse.json({
      success: true,
      document: {
        ...document,
        embedding: undefined, // Don't return large embedding in response
      },
    });
  } catch (error) {
    console.error('Add document error:', error);
    return NextResponse.json(
      { error: 'Failed to add document', details: error.message },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (id) {
      const doc = await getDocument(id);
      if (!doc) {
        return NextResponse.json({ error: 'Document not found' }, { status: 404 });
      }
      return NextResponse.json({ document: { ...doc, embedding: undefined } });
    }

    const documents = await getDocuments();
    return NextResponse.json({
      documents: documents.map(d => ({ ...d, embedding: undefined })),
    });
  } catch (error) {
    console.error('Get documents error:', error);
    return NextResponse.json(
      { error: 'Failed to get documents' },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Document ID required' }, { status: 400 });
    }

    await deleteDocument(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete document error:', error);
    return NextResponse.json(
      { error: 'Failed to delete document' },
      { status: 500 }
    );
  }
}
