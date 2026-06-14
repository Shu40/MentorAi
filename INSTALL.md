# Bitmeex Mentor – Installation Guide

## Prerequisites

| Requirement | Version | Check |
|---|---|---|
| Python | 3.11+ | `python --version` |
| Node.js | 18+ | `node --version` |
| npm | 9+ | `npm --version` |
| VS Code | 1.85+ | Help → About |
| Git | any | `git --version` |

---

## Step 1: Clone the Repository

```bash
git clone https://github.com/your-org/bitmeex-mentor.git
cd bitmeex-mentor
```

Or download and extract the ZIP.

---

## Step 2: Backend Installation

### 2.1 Create Python Virtual Environment

```bash
cd backend

# Windows
python -m venv venv
venv\Scripts\activate

# Linux / macOS
python3 -m venv venv
source venv/bin/activate
```

### 2.2 Install Python Dependencies

```bash
pip install --upgrade pip
pip install -r requirements.txt
```

### 2.3 Configure Environment

```bash
# Copy the example env file
copy .env.example .env    # Windows
cp .env.example .env      # Linux/Mac

# Edit .env with your settings
```

Open `.env` and fill in:
```env
GEMINI_API_KEY=your_gemini_api_key_here
DEBUG=false
HOST=127.0.0.1
PORT=8765
```

### 2.4 Get Your Gemini API Key

1. Visit: https://aistudio.google.com/app/apikey
2. Sign in with your Google account
3. Click **"Create API Key"**
4. Copy the key and paste it in `.env`

> **Note:** The extension works in offline mode without a Gemini API key — it uses static analysis tools (Ruff, Pylint, AST).

### 2.5 Start the Backend

```bash
# From the backend directory (with venv activated):
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8765 --reload

# You should see:
# INFO:     Uvicorn running on http://127.0.0.1:8765
```

### 2.6 Verify Backend

Open: http://127.0.0.1:8765/health

Expected response:
```json
{
  "status": "ok",
  "version": "1.0.0",
  "ai_available": true,
  "cache_stats": { "size": 0, "maxsize": 512, "ttl": 3600 }
}
```

---

## Step 3: Extension Installation

### 3.1 Install Node Dependencies

```bash
cd extension
npm install
```

### 3.2 Compile TypeScript

```bash
npm run compile
```

### 3.3 Open in VS Code

```bash
code .
```

### 3.4 Run the Extension (Development Mode)

Press **F5** in VS Code.

A new VS Code window will open with Bitmeex Mentor loaded.

---

## Step 4: Verify Installation

1. In the new Extension Host window, open any Python file
2. Select some code
3. Right-click → **"Bitmeex Mentor 🤖"** → **"Explain Code"**
4. The side panel should open with the analysis

---

## Step 5: Package as .vsix (Optional)

To install permanently without VS Code Marketplace:

```bash
cd extension

# Install vsce
npm install -g @vscode/vsce

# Package
vsce package

# Install the generated .vsix
code --install-extension bitmeex-mentor-1.0.0.vsix
```

---

## Troubleshooting

### Backend not reachable
- Ensure the backend is running: `python -m uvicorn backend.main:app --port 8765`
- Check the port is not blocked by firewall
- Verify `bitmeex.backendUrl` in VS Code settings

### Python import errors
- Ensure you're running from the project root: `cd bitmeex-mentor`
- Re-activate your virtual environment
- Re-install: `pip install -r backend/requirements.txt`

### TypeScript compilation errors
- Run `npm install` in the `extension/` directory
- Ensure Node.js 18+: `node --version`

### Gemini API errors
- Verify your API key in `backend/.env`
- Check quota at https://aistudio.google.com/
- The extension falls back to offline mode automatically
