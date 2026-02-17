import { Ollama } from 'ollama';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Ollama client
const ollama = new Ollama({
    host: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
});

// Generate chat response with context
export async function generateResponse(question, context = '') {
    try {
        const prompt = context
            ? `Context information is below:\n${context}\n\nGiven the context information and not prior knowledge, answer the question: ${question}`
            : question;

        const messages = [
            { role: 'system', content: process.env.SYSTEM_PROMPT || 'You are a helpful assistant.' },
            { role: 'user', content: prompt }
        ];

        const response = await ollama.chat({
            model: process.env.OLLAMA_MODEL || 'llama3.1:8b',
            messages: messages,
        });

        return response.message.content;
    } catch (error) {
        console.error('Error generating response from Ollama:', error);
        throw error;
    }
}

export default {
    generateResponse,
};
