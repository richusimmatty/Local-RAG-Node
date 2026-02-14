// Test WITHOUT ORDER BY to see if that's the issue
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

async function testWithoutOrderBy() {
    console.log('Testing WITHOUT ORDER BY...\n');

    try {
        // Generate embedding
        console.log('1. Generating embedding...');
        const embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
        const output = await embedder('software engineer', { pooling: 'mean', normalize: true });
        const embedding = Array.from(output.data);
        const vectorString = `[${embedding.join(',')}]`;
        console.log(`   ✓ Generated ${embedding.length} dimensions\n`);

        // Test 1: Just SELECT with distance, NO ORDER BY
        console.log('2. SELECT with distance calculation, NO ORDER BY...');
        const query1 = `
            SELECT id, LEFT(content, 50) as preview,
                   embedding <=> '${vectorString}'::vector as distance
            FROM document_embeddings
            LIMIT 1
        `;
        const result1 = await pool.query(query1);
        console.log(`   Result: ${result1.rows.length} rows`);
        if (result1.rows.length > 0) {
            console.log(`   ID: ${result1.rows[0].id}`);
            console.log(`   Distance: ${result1.rows[0].distance}`);
            console.log(`   Preview: ${result1.rows[0].preview}\n`);
        } else {
            console.log('   NO ROWS RETURNED!\n');
        }

        // Test 2: Just SELECT id, NO distance calculation
        console.log('3. SELECT id only, NO distance...');
        const query2 = `
            SELECT id
            FROM document_embeddings
            LIMIT 1
        `;
        const result2 = await pool.query(query2);
        console.log(`   Result: ${result2.rows.length} rows`);
        if (result2.rows.length > 0) {
            console.log(`   ID: ${result2.rows[0].id}\n`);
        }

        // Test 3: Check if the distance operator itself causes issues
        console.log('4. Testing if distance operator works at all...');
        const query3 = `
            SELECT 
                '[1,2,3]'::vector <=> '[4,5,6]'::vector as test_distance
        `;
        const result3 = await pool.query(query3);
        console.log(`   Result: ${result3.rows.length} rows`);
        if (result3.rows.length > 0) {
            console.log(`   Test distance: ${result3.rows[0].test_distance}\n`);
        }

    } catch (error) {
        console.error('Error:', error.message);
        console.error('Stack:', error.stack);
    }

    await pool.end();
}

testWithoutOrderBy();
