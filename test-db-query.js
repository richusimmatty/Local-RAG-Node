// Debug script to test database connection and query
import pg from 'pg';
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

async function testQuery() {
    console.log('🔍 Testing direct database query...\n');

    try {
        // Test 1: Simple count
        const countResult = await pool.query('SELECT COUNT(*) FROM document_embeddings');
        console.log(`✓ Total documents: ${countResult.rows[0].count}\n`);

        // Test 2: Check if embeddings exist
        const embResult = await pool.query('SELECT id, embedding IS NOT NULL as has_emb FROM document_embeddings');
        console.log('✓ Embedding status:');
        embResult.rows.forEach(row => {
            console.log(`  ID ${row.id}: ${row.has_emb ? 'HAS embedding' : 'NO embedding'}`);
        });
        console.log('');

        // Test 3: Try a simple vector query without parameters
        const simpleQuery = `
            SELECT id, LEFT(content, 100) as preview
            FROM document_embeddings
            LIMIT 1
        `;
        const simpleResult = await pool.query(simpleQuery);
        console.log('✓ Simple query result:');
        console.log(simpleResult.rows);
        console.log('');

    } catch (error) {
        console.error('❌ Error:', error);
    }

    await pool.end();
}

testQuery();
