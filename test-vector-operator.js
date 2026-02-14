// Test the vector distance operator specifically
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

async function testVectorOperator() {
    console.log('Testing vector distance operator...\n');

    try {
        // Generate embedding
        console.log('1. Generating embedding...');
        const embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
        const output = await embedder('software engineer', { pooling: 'mean', normalize: true });
        const embedding = Array.from(output.data);
        console.log(`   ✓ Generated ${embedding.length} dimensions\n`);

        // Test 1: Direct string interpolation (NOT SAFE but for testing)
        console.log('2. Testing with string interpolation...');
        const vectorString = `[${embedding.join(',')}]`;
        const query1 = `
            SELECT id, LEFT(content, 50) as preview,
                   embedding <=> '${vectorString}'::vector as distance
            FROM document_embeddings
            ORDER BY distance
            LIMIT 1
        `;
        const result1 = await pool.query(query1);
        console.log(`   Result: ${result1.rows.length} rows`);
        if (result1.rows.length > 0) {
            console.log(`   Distance: ${result1.rows[0].distance}`);
            console.log(`   Preview: ${result1.rows[0].preview}\n`);
        }

        // Test 2: Using parameter with CAST
        console.log('3. Testing with parameter and CAST...');
        const query2 = `
            SELECT id, LEFT(content, 50) as preview,
                   embedding <=> CAST($1 AS vector) as distance
            FROM document_embeddings
            ORDER BY distance
            LIMIT 1
        `;
        const result2 = await pool.query(query2, [vectorString]);
        console.log(`   Result: ${result2.rows.length} rows`);
        if (result2.rows.length > 0) {
            console.log(`   Distance: ${result2.rows[0].distance}`);
            console.log(`   Preview: ${result2.rows[0].preview}\n`);
        }

        // Test 3: Using parameter directly
        console.log('4. Testing with parameter directly...');
        const query3 = `
            SELECT id, LEFT(content, 50) as preview,
                   embedding <=> $1::vector as distance
            FROM document_embeddings
            ORDER BY distance
            LIMIT 1
        `;
        const result3 = await pool.query(query3, [vectorString]);
        console.log(`   Result: ${result3.rows.length} rows`);
        if (result3.rows.length > 0) {
            console.log(`   Distance: ${result3.rows[0].distance}`);
            console.log(`   Preview: ${result3.rows[0].preview}`);
        }

    } catch (error) {
        console.error('Error:', error.message);
        console.error('Detail:', error.detail || 'No detail');
    }

    await pool.end();
}

testVectorOperator();
