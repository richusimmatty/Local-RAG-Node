document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const uploadStatus = document.getElementById('upload-status');
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input');
    const chatContainer = document.getElementById('chat-container');

    // --- File Upload Logic ---

    // Handle drag over
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('border-terminal-green', 'bg-terminal-gray/80');
    });

    // Handle drag leave
    dropZone.addEventListener('dragleave', (e) => {
        e.preventDefault();
        dropZone.classList.remove('border-terminal-green', 'bg-terminal-gray/80');
    });

    // Handle drop
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('border-terminal-green', 'bg-terminal-gray/80');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            uploadFile(files[0]);
        }
    });

    // Handle file input change
    fileInput.addEventListener('change', (e) => {
        if (fileInput.files.length > 0) {
            uploadFile(fileInput.files[0]);
        }
    });

    function uploadFile(file) {
        logStatus(`Starting upload: ${file.name}...`);
        
        const formData = new FormData();
        formData.append('file', file);

        fetch('/api/ingest', {
            method: 'POST',
            body: formData
        })
        .then(response => {
            if (response.ok) {
                return response.text();
            }
            throw new Error('Upload failed');
        })
        .then(data => {
            logStatus(`SUCCESS: ${file.name} ingested.`);
            logStatus(`Privacy Gate: PII Masked.`);
            logStatus(`Vector Store: Embeddings Saved.`);
        })
        .catch(error => {
            logStatus(`ERROR: ${error.message}`);
        });
    }

    function logStatus(message) {
        uploadStatus.classList.remove('hidden');
        const logEntry = document.createElement('div');
        logEntry.className = 'text-green-400 mb-1';
        logEntry.textContent = `> ${message}`;
        uploadStatus.appendChild(logEntry);
        uploadStatus.scrollTop = uploadStatus.scrollHeight;
    }

    // --- Chat Logic ---

    chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const question = chatInput.value.trim();
        if (!question) return;

        // Add User Message
        addMessage('USER', question);
        chatInput.value = '';

        // Show loading state
        const loadingId = addLoadingMessage();

        // Call API
        fetch(`/api/chat/ask?question=${encodeURIComponent(question)}`)
            .then(response => response.text())
            .then(answer => {
                removeMessage(loadingId);
                addMessage('AI', answer);
            })
            .catch(error => {
                removeMessage(loadingId);
                addMessage('AI', `System Error: ${error.message}`, true);
            });
    });

    function addMessage(sender, text, isError = false) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'flex items-start space-x-3 animate-fade-in';
        
        const isAI = sender === 'AI';
        
        const avatar = document.createElement('div');
        avatar.className = `flex-shrink-0 w-8 h-8 rounded flex items-center justify-center border ${isAI ? 'bg-terminal-green/20 text-terminal-green border-terminal-green' : 'bg-gray-700 text-white border-gray-600'}`;
        avatar.textContent = sender;

        const bubble = document.createElement('div');
        bubble.className = `${isAI ? 'bg-terminal-gray border-gray-700' : 'bg-gray-800 border-gray-700'} border rounded-lg p-3 max-w-[80%] shadow-md`;
        
        const textP = document.createElement('p');
        textP.className = isError ? 'text-red-500' : 'text-gray-300';
        textP.innerText = text; // Use innerText for safety

        bubble.appendChild(textP);
        
        if (isAI) {
            messageDiv.appendChild(avatar);
            messageDiv.appendChild(bubble);
        } else {
            messageDiv.className += ' flex-row-reverse space-x-reverse';
            messageDiv.appendChild(avatar);
            messageDiv.appendChild(bubble);
        }

        chatContainer.appendChild(messageDiv);
        chatContainer.scrollTop = chatContainer.scrollHeight;
    }

    function addLoadingMessage() {
        const id = 'loading-' + Date.now();
        const messageDiv = document.createElement('div');
        messageDiv.id = id;
        messageDiv.className = 'flex items-start space-x-3';
        
        const avatar = document.createElement('div');
        avatar.className = 'flex-shrink-0 w-8 h-8 rounded bg-terminal-green/20 flex items-center justify-center text-terminal-green border border-terminal-green';
        avatar.textContent = 'AI';

        const bubble = document.createElement('div');
        bubble.className = 'bg-terminal-gray border border-gray-700 rounded-lg p-3 shadow-md';
        bubble.innerHTML = '<span class="animate-pulse">Analyzing vector database...</span>';

        messageDiv.appendChild(avatar);
        messageDiv.appendChild(bubble);
        chatContainer.appendChild(messageDiv);
        chatContainer.scrollTop = chatContainer.scrollHeight;
        
        return id;
    }

    function removeMessage(id) {
        const msg = document.getElementById(id);
        if (msg) msg.remove();
    }
});
