import express from 'express';
import { searchSimilarDocuments } from '../config/vectorStore.js';
import { generateResponse } from '../config/ollama.js';

const router = express.Router();

/**
 * GET /api/chat/ask?question=...
 * Ask a question and get RAG-powered response
 */
router.get('/ask', async (req, res) => {
    try {
        const { question } = req.query;

        if (!question || question.trim().length === 0) {
            return res.status(400).json({ error: 'Question is required' });
        }

        console.log(`\n📝 Question: ${question}`);

        // Step 1: Retrieve relevant context from vector store
        console.log('🔍 Searching vector database...');
        const similarDocs = await searchSimilarDocuments(question, 3);

        // Build context from retrieved documents
        const context = similarDocs
            .map((doc, idx) => `[Document ${idx + 1}] ${doc.content}`)
            .join('\n\n');

        console.log(`✓ Found ${similarDocs.length} relevant documents`);
        if (similarDocs.length > 0) {
            console.log(`  Top similarity: ${(similarDocs[0].similarity * 100).toFixed(2)}%`);
            console.log(`  Context length: ${context.length} characters`);
        } else {
            console.log('⚠️  No documents found in vector database!');
        }

        // Step 2: Generate response using Ollama with context
        console.log('🤖 Generating response with Ollama...');
        const answer = await generateResponse(question, context);
        console.log(`✓ Response generated (${answer.length} chars)\n`);

        // Return plain text response (matching Java version behavior)
        res.send(answer);
    } catch (error) {
        console.error('Chat endpoint error:', error);
        res.status(500).json({
            error: error.message || 'Failed to generate response',
        });
    }
});

export default router;
