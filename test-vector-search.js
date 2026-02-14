// Test script to verify vector search is working
import { searchSimilarDocuments } from './src/config/vectorStore.js';
import dotenv from 'dotenv';

dotenv.config();

async function testVectorSearch() {
    console.log('🧪 Testing Vector Search...\n');

    try {
        // Test query
        const testQuery = "software engineer";
        console.log(`Query: "${testQuery}"\n`);

        // Search
        const results = await searchSimilarDocuments(testQuery, 3);

        console.log(`✓ Found ${results.length} documents\n`);

        results.forEach((doc, idx) => {
            console.log(`--- Document ${idx + 1} ---`);
            console.log(`ID: ${doc.id}`);
            console.log(`Similarity: ${(doc.similarity * 100).toFixed(2)}%`);
            console.log(`Content preview: ${doc.content.substring(0, 200)}...`);
            console.log(`Metadata:`, doc.metadata);
            console.log('');
        });

        if (results.length === 0) {
            console.log('⚠️  No results found. This could mean:');
            console.log('   1. No documents in database');
            console.log('   2. Embedding model mismatch');
            console.log('   3. Database connection issue');
        }

    } catch (error) {
        console.error('❌ Error:', error);
    }

    process.exit(0);
}

testVectorSearch();
