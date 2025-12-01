# 🚀 API URL Quick Reference

## ✅ Correct Pattern

### .env File:
```bash
VITE_API_BASE_URL=https://maeve-ai.onrender.com
```
**NO `/api` at the end!**

### Code:
```typescript
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const url = `${API_BASE_URL}/api/endpoint`;
```

### Result:
```
https://maeve-ai.onrender.com/api/endpoint ✅
```

---

## ❌ Wrong Pattern (Before Fix)

### .env File:
```bash
VITE_API_BASE_URL=https://maeve-ai.onrender.com/api  ❌
```

### Code:
```typescript
const url = `${API_BASE_URL}/api/endpoint`;
```

### Result:
```
https://maeve-ai.onrender.com/api/api/endpoint ❌❌❌
```

---

## 📝 Files Updated

✅ `.env` - Removed `/api`  
✅ `.env.example` - Added documentation  
✅ `src/presentation/services/api/baseApi.ts`  
✅ `src/presentation/services/api/streamingApi.ts`  
✅ `src/services/firebaseAuthService.ts`  
✅ `src/services/hexagonalApiService.ts`  
✅ `src/services/aiApi.ts`  
✅ `src/services/claudeApi.ts`  
✅ `src/services/ollamaApi.ts`  
✅ `src/services/api.ts`  

---

## ✅ Build Status

```bash
npm run build
# ✅ SUCCESS - No errors
```

---

## 🧪 Quick Test

```bash
# 1. Check .env
cat .env | grep VITE_API_BASE_URL
# Should NOT have /api at the end

# 2. Run app
npm run dev

# 3. Open DevTools Network tab
# Check API calls - should be:
# ✅ https://maeve-ai.onrender.com/api/...
# NOT: ❌ https://maeve-ai.onrender.com/api/api/...
```

---

## 📋 Deployment Checklist

- [ ] `.env` has correct URL (no `/api`)
- [ ] `npm run build` succeeds
- [ ] Test locally with production URL
- [ ] Deploy
- [ ] Test all features end-to-end
- [ ] Check Network tab for correct URLs

---

**READY FOR DEPLOYMENT** ✅
