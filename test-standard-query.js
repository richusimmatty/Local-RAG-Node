// Test standard vector query with HNSW index
import pg from 'pg';
import { pipeline } from '@xenova/transformers';
import dotenv from 'dotenv';
import pgvector from 'pgvector/pg';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
});

async function testStandardQuery() {
    console.log('Testing standard query with HNSW index...\n');

    try {
        // Generate embedding
        const embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
        const output = await embedder('software engineer', { pooling: 'mean', normalize: true });
        const queryEmbedding = Array.from(output.data);
        const vectorString = pgvector.toSql(queryEmbedding);

        console.log(`Generated embedding\n`);

        const sql = `
            SELECT 
                id,
                1 - (embedding <=> $1) as similarity
            FROM document_embeddings
            ORDER BY embedding <=> $1
            LIMIT 3
        `;

        const result = await pool.query(sql, [vectorString]);
        console.log(`✓ Result: ${result.rows.length} rows`);
        if (result.rows.length > 0) {
            console.log(`   Similarity: ${result.rows[0].similarity}`);
        }

    } catch (error) {
        console.error('Error:', error.message);
    }

    await pool.end();
}

testStandardQuery();
