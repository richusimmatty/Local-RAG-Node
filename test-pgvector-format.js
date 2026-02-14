// Test if the issue is with pgvector format or SQL
import pg from 'pg';
import { pipeline } from '@xenova/transformers';
import pgvector from 'pgvector/pg';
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

async function testVectorQuery() {
    console.log('🧪 Testing Vector Query Format...\n');

    try {
        // Step 1: Generate a test embedding
        console.log('1. Loading model and generating test embedding...');
        const embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
        const output = await embedder('test query', { pooling: 'mean', normalize: true });
        const embedding = Array.from(output.data);
        console.log(`   ✓ Generated ${embedding.length} dimensional embedding\n`);

        // Step 2: Convert to pgvector format
        console.log('2. Converting to pgvector SQL format...');
        const vectorSql = pgvector.toSql(embedding);
        console.log(`   ✓ Converted: ${vectorSql.substring(0, 50)}...\n`);

        // Step 3: Try inserting directly without parameters
        console.log('3. Testing if we can query existing embeddings...');
        const testQuery = `
            SELECT 
                id, 
                LEFT(content, 50) as preview,
                embedding <=> '[${embedding.join(',')}]'::vector as distance
            FROM document_embeddings
            ORDER BY embedding <=> '[${embedding.join(',')}]'::vector
            LIMIT 1
        `;

        const result = await pool.query(testQuery);
        console.log(`   ✓ Query returned ${result.rows.length} rows`);
        if (result.rows.length > 0) {
            console.log(`   Distance: ${result.rows[0].distance}`);
            console.log(`   Preview: ${result.rows[0].preview}\n`);
        }

        // Step 4: Try with parameterized query
        console.log('4. Testing parameterized query...');
        const paramQuery = `
            SELECT 
                id,
                LEFT(content, 50) as preview,
                embedding <=> $1 as distance
            FROM document_embeddings
            ORDER BY embedding <=> $1
            LIMIT 1
        `;

        const paramResult = await pool.query(paramQuery, [vectorSql]);
        console.log(`   ✓ Parameterized query returned ${paramResult.rows.length} rows`);
        if (paramResult.rows.length > 0) {
            console.log(`   Distance: ${paramResult.rows[0].distance}`);
            console.log(`   Preview: ${paramResult.rows[0].preview}`);
        }

    } catch (error) {
        console.error('❌ Error:', error.message);
        console.error('Stack:', error.stack);
    }

    await pool.end();
}

testVectorQuery();
