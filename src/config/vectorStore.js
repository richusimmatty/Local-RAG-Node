import { pipeline } from '@xenova/transformers';
import pool from './database.js';
import pgvector from 'pgvector/pg';

let embedder = null;

// Initialize the embedding model (lazy loading)
async function getEmbedder() {
    if (!embedder) {
        console.log('Loading embedding model...');
        // Using all-MiniLM-L6-v2 model (384 dimensions)
        embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
        console.log('✓ Embedding model loaded');
    }
    return embedder;
}

// Generate embeddings for text
export async function generateEmbedding(text) {
    const model = await getEmbedder();
    const output = await model(text, { pooling: 'mean', normalize: true });
    return Array.from(output.data);
}

// Add document with embedding to vector store
export async function addDocument(content, metadata = {}) {
    try {
        const embedding = await generateEmbedding(content);
        const embeddingVector = pgvector.toSql(embedding);

        const query = `
      INSERT INTO document_embeddings (content, embedding, metadata)
      VALUES ($1, $2, $3)
      RETURNING id
    `;

        const result = await pool.query(query, [content, embeddingVector, metadata]);
        console.log(`✓ Document added to vector store (ID: ${result.rows[0].id})`);
        return result.rows[0].id;
    } catch (error) {
        console.error('Error adding document to vector store:', error);
        throw error;
    }
}

// Search for similar documents
export async function searchSimilarDocuments(query, limit = 5) {
    try {
        console.log(`[VectorStore] Generating embedding for query: "${query.substring(0, 50)}..."`);
        const queryEmbedding = await generateEmbedding(query);
        const embeddingVector = pgvector.toSql(queryEmbedding);

        const sql = `
      SELECT 
        id,
        content,
        metadata,
        1 - (embedding <=> $1) as similarity
      FROM document_embeddings
      ORDER BY embedding <=> $1
      LIMIT $2
    `;

        console.log(`[VectorStore] Executing similarity search (limit: ${limit})...`);
        const result = await pool.query(sql, [embeddingVector, limit]);
        console.log(`[VectorStore] Query returned ${result.rows.length} rows`);

        if (result.rows.length > 0) {
            console.log(`[VectorStore] Top result similarity: ${(result.rows[0].similarity * 100).toFixed(2)}%`);
        }

        return result.rows;
    } catch (error) {
        console.error('[VectorStore] Error searching similar documents:', error);
        console.error('[VectorStore] Error details:', error.message);
        throw error;
    }
}

export default {
    generateEmbedding,
    addDocument,
    searchSimilarDocuments,
};
