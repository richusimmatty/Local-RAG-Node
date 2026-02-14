import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { initializeDatabase } from './config/database.js';
import chatRouter from './routes/chat.js';
import ingestionRouter from './routes/ingestion.js';

// ES Module __dirname equivalent
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 8081;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (HTML, CSS, JS)
app.use(express.static(path.join(__dirname, '../public')));

// API Routes
app.use('/api/chat', chatRouter);
app.use('/api', ingestionRouter);

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'ok', service: 'Secure-Local-RAG Node.js' });
});

// Start server
async function startServer() {
    try {
        console.log('🚀 Starting Secure-Local-RAG Node.js Server...\n');

        // Initialize database and create tables
        console.log('📊 Initializing database...');
        await initializeDatabase();

        // Start Express server
        app.listen(PORT, () => {
            console.log('\n✨ Server is running!');
            console.log(`📍 URL: http://localhost:${PORT}`);
            console.log(`🔒 Privacy Gate: ${process.env.PRIVACY_GATE_URL}`);
            console.log(`🤖 Ollama: ${process.env.OLLAMA_BASE_URL}`);
            console.log(`💾 Database: ${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`);
            console.log('\n✓ Ready to accept requests!\n');
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log('\n\n👋 Shutting down gracefully...');
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log('\n\n👋 Shutting down gracefully...');
    process.exit(0);
});

// Start the application
startServer();
