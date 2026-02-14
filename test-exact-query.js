// Test the EXACT query we're using in the app
import pg from 'pg';
import { pipeline } from '@xenova/transformers';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
});

async function testExactQuery() {
    console.log('Testing EXACT query from vectorStore.js...\n');

    try {
        // Generate embedding
        const embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
        const output = await embedder('software engineer', { pooling: 'mean', normalize: true });
        const queryEmbedding = Array.from(output.data);
        const vectorString = `[${queryEmbedding.join(',')}]`;

        console.log(`Vector string length: ${vectorString.length}`);
        console.log(`First 100 chars: ${vectorString.substring(0, 100)}...\n`);

        // This is the EXACT query from the fixed code
        const sql = `
      SELECT 
        id,
        content,
        metadata,
        1 - (embedding <=> '${vectorString}'::vector) as similarity
      FROM document_embeddings
      ORDER BY embedding <=> '${vectorString}'::vector
      LIMIT $1
    `;

        console.log('Executing query with LIMIT = 3...\n');
        const result = await pool.query(sql, [3]);

        console.log(`✓ Result: ${result.rows.length} rows\n`);

        if (result.rows.length > 0) {
            result.rows.forEach((row, idx) => {
                console.log(`Row ${idx + 1}:`);
                console.log(`  ID: ${row.id}`);
                console.log(`  Similarity: ${(row.similarity * 100).toFixed(2)}%`);
                console.log(`  Content preview: ${row.content.substring(0, 100)}...`);
                console.log('');
            });
        } else {
            console.log('NO ROWS - Let me try without ORDER BY...\n');

            const sql2 = `
                SELECT 
                    id,
                    LEFT(content, 100) as preview,
                    1 - (embedding <=> '${vectorString}'::vector) as similarity
                FROM document_embeddings
                LIMIT 3
            `;

            const result2 = await pool.query(sql2);
            console.log(`Without ORDER BY: ${result2.rows.length} rows`);
            if (result2.rows.length > 0) {
                console.log('First row:', result2.rows[0]);
            }
        }

    } catch (error) {
        console.error('Error:', error.message);
        console.error('Code:', error.code);
        console.error('Detail:', error.detail);
    }

    await pool.end();
}

testExactQuery();
