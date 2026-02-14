# Secure-Local-RAG 🛡️🤖 (Node.js)

**A Privacy-First, Fully Offline Retrieval-Augmented Generation System**

This is the Node.js implementation of Secure-Local-RAG, a secure, local-first RAG system designed for processing sensitive documents without data ever leaving your infrastructure. It combines a robust Express.js backend with a specialized Python privacy sidecar and local LLM inference.

## 🏗️ Architecture

The system follows a microservices-based architecture to separate concerns between application logic, privacy enforcement, and vector storage.

```mermaid
graph TD
    User[User / Client] -->|Upload Doc / Chat| Node["Node.js/Express Application (Port 8081)"]
    
    subgraph "Secure Enclave (Local Network)"
        Node -->|1. Extract Text| Parser["Document Parser (pdf-parse, mammoth)"]
        Node -->|2. Mask PII Request| Privacy["Privacy Gate Service - Python/FastAPI (Port 8080)"]
        Privacy -->|3. Scrubbed Text| Node
        
        Node -->|4. Store Embeddings| PGVector["PostgreSQL + pgvector (Port 5432)"]
        
        Node -->|5. Retrieve Context| PGVector
        Node -->|6. Generate Answer| Ollama["Ollama / Llama 3 (Port 11434)"]
    end
    
    subgraph "Privacy Gate Internals"
        Privacy --> Presidio[Microsoft Presidio]
        Privacy --> Spacy[Spacy NLP Model]
    end
```

## 🚀 Key Features

*   **100% Offline Capability**: Uses local Llama 3 models via Ollama. No API keys required.
*   **Privacy-First Ingestion**: Automatically strips PII (Personally Identifiable Information) like names, emails, and phone numbers *before* vector storage.
*   **Vector Database**: Built on standard PostgreSQL with `pgvector`, ensuring reliability and ease of management.
*   **Node.js Backend**: Modern JavaScript/Node.js implementation with Express.js for robust API handling.
*   **Local Embeddings**: Uses Transformers.js for generating embeddings locally without external API calls.

## 🛠️ Technology Stack

*   **Backend**: Node.js 18+, Express.js
*   **Vector Embeddings**: Transformers.js (Xenova/all-MiniLM-L6-v2)
*   **Document Parsing**: pdf-parse, mammoth (DOCX), native text parsing
*   **Privacy Engine**: Python 3.12, FastAPI, Microsoft Presidio, Spacy `en_core_web_lg`
*   **Database**: PostgreSQL 16 with `pgvector` extension
*   **LLM Runtime**: Ollama (Llama 3.1:8b)
*   **Frontend**: Plain HTML/JS with TailwindCSS (Cyberpunk aesthetic)

## 🏁 Getting Started

### Prerequisites

*   **Node.js** 18+ and npm
*   **Docker & Docker Compose** (for PostgreSQL)
*   **Python** 3.10+ (for Privacy Gate)
*   **Ollama** with `llama3.1:8b` model installed

### Installation & Run

1.  **Clone or navigate to this directory**:
    ```bash
    cd Secure-Local-RAG-Node
    ```

2.  **Install Node.js dependencies**:
    ```bash
    npm install
    ```

3.  **Start PostgreSQL Database**:
    ```bash
    docker-compose up -d
    ```

4.  **Start Privacy Sidecar** (in a separate terminal):
    ```bash
    cd privacy-gate
    pip install -r requirements.txt
    python main.py
    ```

5.  **Start Node.js Backend**:
    ```bash
    npm start
    ```

6.  **Access UI**: Open `http://localhost:8081`

### Environment Configuration

The application uses environment variables defined in `.env`. You can customize:

- `PORT` - Server port (default: 8081)
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` - PostgreSQL settings
- `VECTOR_DIMENSIONS` - Embedding dimensions (default: 384)
- `PRIVACY_GATE_URL` - Privacy Gate endpoint
- `OLLAMA_BASE_URL`, `OLLAMA_MODEL` - Ollama configuration

## 🧪 Usage

1.  **Ingest**: Upload a document (PDF, TXT, DOCX) via the drag-drop interface.
    *   *Observation*: Watch the console logs to see PII being replaced with tokens like `[PERSON]` or `[EMAIL]`.
2.  **Chat**: Ask questions about your documents.
    *   *Result*: The LLM answers based **only** on the sanitized data stored in the vector database.

## 📁 Project Structure

```
Secure-Local-RAG-Node/
├── src/
│   ├── index.js                 # Main application entry point
│   ├── config/
│   │   ├── database.js          # PostgreSQL + pgvector setup
│   │   ├── vectorStore.js       # Vector operations & embeddings
│   │   └── ollama.js            # Ollama LLM client
│   ├── routes/
│   │   ├── chat.js              # Chat endpoint with RAG
│   │   └── ingestion.js         # Document upload endpoint
│   ├── services/
│   │   └── ingestionService.js  # Document processing pipeline
│   └── utils/
│       └── documentParser.js    # PDF/TXT/DOCX parsing
├── public/
│   ├── index.html               # Frontend UI
│   └── app.js                   # Frontend JavaScript
├── privacy-gate/                # Python privacy service
├── package.json
├── .env                         # Environment configuration
└── compose.yaml                 # Docker Compose for PostgreSQL

```

## 🔒 Security Note

This project is a proof-of-concept for secure AI. While it implements redaction, always validate privacy controls before using with production sensitive data.

## 🆚 Differences from Java Version

This Node.js implementation provides the same functionality as the original Java/Spring Boot version with these changes:

- **Express.js** instead of Spring Boot
- **Transformers.js** for local embeddings instead of Spring AI Transformers
- **pdf-parse & mammoth** for document parsing instead of Apache Tika
- **ollama npm package** for LLM integration instead of Spring AI Ollama
- **Native ES Modules** (import/export) instead of Java packages
- **Simpler configuration** with `.env` instead of `application.properties`

All core functionality remains identical: RAG-powered chat, PII masking, vector storage, and offline operation.
