# Mistral OCR Web App

A beautiful, fully client-side web application that uses the official **Mistral OCR API** to extract high-accuracy text and markdown from images and PDF documents. 

![OCR Web App UI](.github/preview.png)
![OCR Result UI](.github/result.png)

## Features 🚀
- **100% Client-Side:** No backend required. Simply open `index.html` in your browser.
- **Direct Mistral Integration:** Communicates directly with `api.mistral.ai/v1/ocr`.
- **Drag & Drop Uploads:** Modern and responsive file upload interface.
- **Smart Image Filtering:** Automatically cleans up "empty image tags" from Mistral's markdown output to provide clean text.
- **Secure Key Storage:** Saves your API key locally in your browser so you don't have to enter it every time.
- **Export to TXT:** Download the extracted text directly to your device with one click.
- **Premium Compact UI:** Designed to fit perfectly on laptop screens without the need for scrolling.

## How to Use 🛠️
1. Clone this repository or download the files.
2. Open `index.html` in any modern web browser (Chrome, Edge, Safari, Firefox).
3. Paste your **Mistral API Key** in the input field at the bottom and click the Save icon.
4. Drag and drop an Image or PDF document into the designated area.
5. Click **Convert to Text** and wait for the AI to process your document.
6. Copy the result or download it as a `.txt` file!

## Supported Languages 🌍
The Mistral OCR model supports multiple languages including **Arabic**, English, French, and many more, with incredible accuracy for complex document structures.

## Privacy & Security 🔒
Because this application runs entirely in your browser:
- Your API key is **never** sent to any third-party server (only directly to Mistral).
- Your documents are **never** stored or uploaded anywhere other than the official Mistral API endpoint for processing.

---
*Disclaimer: This is an unofficial UI clone and integration. You need a valid Mistral API key from [mistral.ai](https://mistral.ai/) to use the text extraction features.*
