document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const browseBtn = document.getElementById('browse-btn');
    const filePreview = document.getElementById('file-preview');
    const fileNameDisplay = document.getElementById('file-name');
    const removeFileBtn = document.getElementById('remove-file-btn');
    
    const apiKeyInput = document.getElementById('mistral-api-key');
    const saveKeyBtn = document.getElementById('save-key-btn');
    
    const convertBtn = document.getElementById('convert-btn');
    const loadingSpinner = document.getElementById('loading-spinner');
    
    const resultModal = document.getElementById('result-modal');
    const closeModalBtn = document.getElementById('close-modal');
    const extractedTextArea = document.getElementById('extracted-text');
    const copyTextBtn = document.getElementById('copy-text-btn');
    const saveTxtBtn = document.getElementById('save-txt-btn');

    let currentFile = null;

    // Load saved API key
    const savedApiKey = localStorage.getItem('mistral_api_key');
    if (savedApiKey) {
        apiKeyInput.value = savedApiKey;
    }

    // Save API key
    saveKeyBtn.addEventListener('click', () => {
        const key = apiKeyInput.value.trim();
        if (key) {
            localStorage.setItem('mistral_api_key', key);
            saveKeyBtn.innerHTML = '<i class="fa-solid fa-check" style="color: #10b981;"></i>';
            setTimeout(() => {
                saveKeyBtn.innerHTML = '<i class="fa-regular fa-floppy-disk"></i>';
            }, 2000);
        }
    });

    // File Selection Handlers
    browseBtn.addEventListener('click', () => {
        fileInput.click();
    });

    fileInput.addEventListener('change', (e) => {
        handleFiles(e.target.files);
    });

    // Drag and Drop Handlers
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => dropZone.classList.add('dragover'), false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => dropZone.classList.remove('dragover'), false);
    });

    dropZone.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        handleFiles(files);
    });

    function handleFiles(files) {
        if (files.length > 0) {
            currentFile = files[0];
            
            // Validate file type (image or pdf)
            if (!currentFile.type.startsWith('image/') && currentFile.type !== 'application/pdf') {
                alert('Please upload an image or PDF file.');
                currentFile = null;
                return;
            }

            fileNameDisplay.textContent = currentFile.name;
            filePreview.classList.remove('hidden');
        }
    }

    removeFileBtn.addEventListener('click', () => {
        currentFile = null;
        fileInput.value = '';
        filePreview.classList.add('hidden');
    });

    // Convert Action
    convertBtn.addEventListener('click', async () => {
        if (!currentFile) {
            alert('Please select a file to upload first.');
            return;
        }

        const apiKey = apiKeyInput.value.trim();
        if (!apiKey) {
            alert('Please enter your Mistral API Key to proceed.');
            apiKeyInput.focus();
            return;
        }

        // UI State update
        convertBtn.disabled = true;
        loadingSpinner.classList.remove('hidden');
        convertBtn.querySelector('span').textContent = 'Extracting...';

        try {
            // Functionality to call the OCR API
            const extractedText = await mockMistralOcrCall(currentFile, apiKey);
            
            // Show result
            extractedTextArea.value = extractedText;
            resultModal.classList.remove('hidden');

        } catch (error) {
            alert(`OCR Process Failed: ${error.message}`);
        } finally {
            // Reset UI
            convertBtn.disabled = false;
            loadingSpinner.classList.add('hidden');
            convertBtn.querySelector('span').textContent = 'Convert to Text';
        }
    });

    // Modal Operations
    closeModalBtn.addEventListener('click', () => {
        resultModal.classList.add('hidden');
    });

    saveTxtBtn.addEventListener('click', () => {
        try {
            const textToSave = extractedTextArea.value;
            const blob = new Blob([textToSave], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            
            let downloadName = 'ocr_extraction.txt';
            if (currentFile && currentFile.name) {
                const dotIndex = currentFile.name.lastIndexOf('.');
                const baseName = dotIndex !== -1 ? currentFile.name.substring(0, dotIndex) : currentFile.name;
                downloadName = `${baseName}_extracted.txt`;
            }
            
            a.download = downloadName;
            a.click(); // Standard way without appending to DOM, often works better for file://
            
            setTimeout(() => {
                window.URL.revokeObjectURL(url);
            }, 100);

            // Visual feedback
            const originalHTML = saveTxtBtn.innerHTML;
            saveTxtBtn.innerHTML = '<i class="fa-solid fa-check"></i> Saved!';
            setTimeout(() => {
                saveTxtBtn.innerHTML = originalHTML;
            }, 2000);
        } catch (error) {
            alert('Could not save file: ' + error.message);
        }
    });

    copyTextBtn.addEventListener('click', () => {
        extractedTextArea.select();
        document.execCommand('copy');
        
        const originalText = copyTextBtn.innerHTML;
        copyTextBtn.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
        setTimeout(() => {
            copyTextBtn.innerHTML = originalText;
        }, 2000);
    });

    // Convert File to Base64
    function fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result);
            reader.onerror = error => reject(error);
        });
    }

    // Actual Mistral OCR API Call
    async function mockMistralOcrCall(file, key) {
        try {
            // 1. Convert file to Base64 data URL
            const base64DataUrl = await fileToBase64(file);

            // 2. Prepare payload for Mistral OCR API
            const payload = {
                model: "mistral-ocr-latest",
                document: {
                    type: "document_url",
                    document_url: base64DataUrl
                }
            };

            // 3. Make HTTP Request to Mistral
            const response = await fetch("https://api.mistral.ai/v1/ocr", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${key}`
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            
            // 4. Extract markdown from response
            // Mistral OCR returns pages array with markdown content
            if (data.pages && data.pages.length > 0) {
                let extractedMarkdown = data.pages.map(page => page.markdown).join('\n\n---\n\n');
                
                // Remove Markdown image tags: ![alt](url)
                extractedMarkdown = extractedMarkdown.replace(/!\[.*?\]\(.*?\)/g, '');
                
                // Remove any leftover extra newlines created by image removal
                extractedMarkdown = extractedMarkdown.replace(/\n{3,}/g, '\n\n');

                return extractedMarkdown.trim();
            } else {
                return "Successfully called API, but no text was extracted.";
            }

        } catch (error) {
            console.error("OCR Error:", error);
            throw new Error(error.message || "Failed to contact Mistral OCR API. Ensure your API key is valid and you have access.");
        }
    }
});
