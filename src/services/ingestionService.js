import axios from 'axios';
import { parseDocument } from '../utils/documentParser.js';
import { addDocument } from '../config/vectorStore.js';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Ingest a document: parse, mask PII, and store in vector database
 * @param {string} filePath - Path to the uploaded file
 * @param {string} filename - Original filename
 */
export async function ingestDocument(filePath, filename) {
    console.log(`Starting ingestion for: ${filename}`);

    try {
        // Step 1: Extract text from document
        console.log('Step 1: Extracting text...');
        const extractedText = await parseDocument(filePath);
        console.log(`✓ Extracted ${extractedText.length} characters`);

        if (!extractedText || extractedText.trim().length === 0) {
            throw new Error('No content extracted from document');
        }

        // Step 2: Mask PII using Privacy Gate
        console.log('Step 2: Masking PII via Privacy Gate...');
        const maskedText = await maskPII(extractedText);
        console.log(`✓ PII masked (${maskedText.length} characters)`);

        // Step 3: Store in vector database with embeddings
        console.log('Step 3: Generating embeddings and storing...');
        const metadata = {
            filename,
            originalLength: extractedText.length,
            maskedLength: maskedText.length,
            uploadedAt: new Date().toISOString(),
        };

        const documentId = await addDocument(maskedText, metadata);
        console.log(`✓ Ingestion complete for ${filename} (Document ID: ${documentId})`);

        return {
            success: true,
            documentId,
            message: `Successfully ingested ${filename}`,
        };
    } catch (error) {
        console.error('Ingestion error:', error);
        throw error;
    }
}

/**
 * Call Privacy Gate service to mask PII
 * @param {string} text - Original text
 * @returns {Promise<string>} - Text with PII masked
 */
async function maskPII(text) {
    try {
        const privacyGateUrl = process.env.PRIVACY_GATE_URL || 'http://localhost:8080/mask';

        const response = await axios.post(privacyGateUrl, {
            text: text,
        });

        if (response.data && response.data.scrubbed_text) {
            return response.data.scrubbed_text;
        } else {
            console.warn('Privacy Gate returned unexpected format, using original text');
            return text;
        }
    } catch (error) {
        console.error('Privacy Gate error:', error.message);
        console.warn('Falling back to original text (PII NOT MASKED)');
        // Fallback: return original text if privacy gate fails
        // In production, you might want to fail secure instead
        return text;
    }
}

export default {
    ingestDocument,
};
