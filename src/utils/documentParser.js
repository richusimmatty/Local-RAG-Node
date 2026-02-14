import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import fs from 'fs/promises';
import path from 'path';

/**
 * Parse document based on file type
 * @param {string} filePath - Path to the file
 * @returns {Promise<string>} - Extracted text content
 */
export async function parseDocument(filePath) {
    const ext = path.extname(filePath).toLowerCase();

    try {
        switch (ext) {
            case '.pdf':
                return await parsePDF(filePath);
            case '.txt':
                return await parseText(filePath);
            case '.docx':
                return await parseDocx(filePath);
            default:
                throw new Error(`Unsupported file type: ${ext}`);
        }
    } catch (error) {
        console.error(`Error parsing document ${filePath}:`, error);
        throw error;
    }
}

/**
 * Parse PDF file
 */
async function parsePDF(filePath) {
    const dataBuffer = await fs.readFile(filePath);
    const data = await pdfParse(dataBuffer);
    return data.text;
}

/**
 * Parse text file
 */
async function parseText(filePath) {
    const content = await fs.readFile(filePath, 'utf-8');
    return content;
}

/**
 * Parse DOCX file
 */
async function parseDocx(filePath) {
    const buffer = await fs.readFile(filePath);
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
}

export default {
    parseDocument,
};
