# Ollama Integration Setup Guide

## Overview
Maeve AI now supports both **Claude** and **Ollama** as AI providers. This allows you to:
- Use Claude for production (requires API credits)
- Use Ollama for local development and testing (free, no API keys needed)

## Quick Start with Ollama

### 1. Install Ollama
```bash
# macOS
brew install ollama

# Or download from https://ollama.ai
```

### 2. Start Ollama Service
```bash
ollama serve
```

### 3. Pull the LLaMA 3 Model
```bash
ollama pull llama3
```

### 4. Configure Environment Variables
Create a `.env.local` file in the root directory:

```env
# API Configuration
VITE_API_BASE_URL=http://localhost:3001/api

# AI Provider Configuration (set to 'claude' or 'ollama')
AI_PROVIDER=ollama

# Ollama Configuration (used when AI_PROVIDER=ollama)
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3

# Claude AI Configuration (used when AI_PROVIDER=claude)
VITE_CLAUDE_API_KEY=your_claude_api_key_here
VITE_CLAUDE_MODEL=claude-3-5-sonnet-20241022
VITE_CLAUDE_MAX_TOKENS=4096

# Environment
VITE_ENV=development
```

### 5. Start the Development Server
```bash
npm run dev
```

## Switching Between Providers

### Use Ollama (Local, Free)
In `.env.local`:
```env
AI_PROVIDER=ollama
```

### Use Claude (Cloud, Requires API Key)
In `.env.local`:
```env
AI_PROVIDER=claude
VITE_CLAUDE_API_KEY=sk-ant-your-actual-key-here
```

## API Endpoints

The backend provides three endpoints:

1. **Unified Endpoint** (Recommended)
   - URL: `http://localhost:3001/api/ai/messages`
   - Routes to either Claude or Ollama based on `AI_PROVIDER`

2. **Ollama Direct**
   - URL: `http://localhost:3001/api/ollama/messages`
   - Always uses Ollama

3. **Claude Direct**
   - URL: `http://localhost:3001/api/claude/messages`
   - Always uses Claude

## Testing the Integration

### Test Ollama is Running
```bash
curl http://localhost:11434/api/tags
```

### Test Backend API
```bash
curl -X POST http://localhost:3001/api/ai/messages \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [
      {"role": "user", "content": "What is negligence in tort law?"}
    ]
  }'
```

### Expected Response Format
```json
{
  "id": "ollama-1699...",
  "type": "message",
  "role": "assistant",
  "content": [
    {
      "type": "text",
      "text": "Rather than directly defining negligence, let me guide you..."
    }
  ],
  "model": "llama3",
  "stop_reason": "end_turn"
}
```

## Troubleshooting

### Ollama Connection Error
**Problem:** `Failed to connect to Ollama at http://localhost:11434`

**Solution:**
1. Make sure Ollama is running: `ollama serve`
2. Check if the model is installed: `ollama list`
3. Pull the model if needed: `ollama pull llama3`

### Model Not Found
**Problem:** `Model llama3 not found`

**Solution:**
```bash
ollama pull llama3
```

### Backend Server Not Starting
**Problem:** `ReferenceError: require is not defined in ES module scope`

**Solution:** This is already fixed - the server now uses ES modules with `import` statements.

### Frontend Not Connecting to Backend
**Problem:** Chat messages not getting responses

**Solution:**
1. Check backend is running on port 3001
2. Check browser console for errors
3. Verify `.env.local` has correct `VITE_API_BASE_URL`
4. Make sure `AI_PROVIDER` is set to `ollama` in `.env.local`

## Performance Notes

### Ollama (Local)
- ✅ **Pros:** Free, no API limits, private, works offline
- ⚠️ **Cons:** Slower responses, requires good hardware (8GB+ RAM recommended)
- **Response Time:** 2-10 seconds depending on hardware

### Claude (Cloud)
- ✅ **Pros:** Fast responses, high quality, cloud-based
- ⚠️ **Cons:** Costs money, requires API key, needs internet
- **Response Time:** 1-3 seconds

## System Requirements for Ollama

- **RAM:** 8GB minimum, 16GB recommended
- **Storage:** 4-8GB for the llama3 model
- **CPU:** Modern multi-core processor
- **GPU:** Optional, but improves performance significantly

## Alternative Models

You can use other Ollama models by changing `OLLAMA_MODEL` in `.env.local`:

```bash
# Pull other models
ollama pull mistral
ollama pull codellama
ollama pull llama2

# Update .env.local
OLLAMA_MODEL=mistral
```

## Development Workflow

1. **Local Testing:** Use Ollama for rapid development
2. **Pre-Production:** Test with Claude to ensure quality
3. **Production:** Deploy with Claude for best user experience

## Support

- Ollama Documentation: https://github.com/ollama/ollama
- Claude API Documentation: https://docs.anthropic.com/claude/reference/
- Project Issues: Create an issue in the repository
