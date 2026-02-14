// Minimal test - just try to SELECT from the table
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

async function minimalTest() {
    console.log('Testing minimal query...\n');

    try {
        // Just try to select everything
        const result1 = await pool.query('SELECT id, LEFT(content, 50) as preview FROM document_embeddings');
        console.log(`Query 1 - SELECT without WHERE: ${result1.rows.length} rows`);
        if (result1.rows.length > 0) {
            console.log('First row:', result1.rows[0]);
        }
        console.log('');

        // Try with ORDER BY on a non-vector column
        const result2 = await pool.query('SELECT id FROM document_embeddings ORDER BY id LIMIT 1');
        console.log(`Query 2 - ORDER BY id: ${result2.rows.length} rows`);
        if (result2.rows.length > 0) {
            console.log('First row:', result2.rows[0]);
        }
        console.log('');

        // Try with a simple vector distance (no parameters)
        const result3 = await pool.query(`
            SELECT id 
            FROM document_embeddings 
            WHERE embedding IS NOT NULL
            LIMIT 1
        `);
        console.log(`Query 3 - WHERE embedding IS NOT NULL: ${result3.rows.length} rows`);
        if (result3.rows.length > 0) {
            console.log('First row:', result3.rows[0]);
        }

    } catch (error) {
        console.error('Error:', error.message);
    }

    await pool.end();
}

minimalTest();
