# 🧹 Cleanup Old Node.js Backend

## Overview
Now that the frontend uses the Python backend on Render, you can optionally clean up the old Node.js backend code to simplify the repository.

---

## ⚠️ Before You Start

### Backup First!
```bash
git add -A
git commit -m "Backup before backend cleanup"
git push
```

### What You're Removing
- Node.js/Express backend server
- TypeScript backend compilation
- Hexagonal architecture backend code
- Backend dependencies

---

## Files/Folders to Remove

### 1. Backend Server Files
```bash
rm -rf server/
rm -rf dist-server/
rm tsconfig.backend.json
rm fix-esm-imports.js
```

### 2. Backend Source Code (Hexagonal Architecture)
```bash
rm -rf src/domain/
rm -rf src/application/
rm -rf src/infrastructure/
```

**Note**: Keep `src/` folder for frontend code!

### 3. Backend Documentation
```bash
rm PYTHON_BACKEND_MIGRATION_ROADMAP.md
rm PYTHON_IMPLEMENTATION_GUIDE.md
rm START_PYTHON_MIGRATION.sh
rm PYTHON_MIGRATION_SUMMARY.md
rm FINAL_FIX_SUMMARY.md
rm SYSTEM_WORKING_SUMMARY.md
rm FINAL_WORKING_FIX.md
rm DEBUG_AUTH_TOKEN.md
rm FIREBASE_AUTH_FIX.md
rm FIX_FIREBASE_AUTH.sh
rm FIREBASE_AUTH_COMPLETE_FIX.md
rm QUICK_FIX.md
```

### 4. Update package.json

Remove these scripts:
```json
{
  "scripts": {
    "build:backend": "...",  // REMOVE
    "server": "...",         // REMOVE
    "test:architecture": "...", // REMOVE
    // Keep these:
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

Remove backend dependencies:
```bash
npm uninstall express cors firebase-admin anthropic @types/express @types/cors
```

### 5. Optional: Remove Backend Environment Variables

In `.env.example` and `.env.local`, you can remove:
- `FIREBASE_SERVICE_ACCOUNT_BASE64` (backend only)
- `AI_PROVIDER` (backend only)
- Any backend-specific configs

---

## What to Keep

### ✅ Keep These Files/Folders
- `src/components/` - React components
- `src/pages/` - React pages
- `src/presentation/` - Frontend API services & hooks
- `src/services/` - Frontend Firebase service
- `src/lib/` - Frontend utilities (conversations, progress, etc.)
- `src/types/` - TypeScript types
- `public/` - Static assets
- `index.html` - HTML entry point
- `vite.config.ts` - Vite config
- `tsconfig.json` - TypeScript config (frontend)
- `package.json` - Keep with frontend dependencies
- `.env.local` - With frontend env vars
- `firestore.rules` - Firestore security rules

---

## Step-by-Step Cleanup Commands

### Option 1: Automatic Cleanup Script
Create `cleanup-backend.sh`:
```bash
#!/bin/bash
echo "🧹 Cleaning up old Node.js backend..."

# Backend directories
rm -rf server/
rm -rf dist-server/
rm -rf src/domain/
rm -rf src/application/
rm -rf src/infrastructure/

# Backend config files
rm -f tsconfig.backend.json
rm -f fix-esm-imports.js

# Backend docs
rm -f PYTHON_BACKEND_MIGRATION_ROADMAP.md
rm -f PYTHON_IMPLEMENTATION_GUIDE.md
rm -f START_PYTHON_MIGRATION.sh
rm -f PYTHON_MIGRATION_SUMMARY.md
rm -f FINAL_FIX_SUMMARY.md
rm -f SYSTEM_WORKING_SUMMARY.md
rm -f FINAL_WORKING_FIX.md
rm -f DEBUG_AUTH_TOKEN.md
rm -f FIREBASE_AUTH_FIX.md
rm -f FIX_FIREBASE_AUTH.sh
rm -f FIREBASE_AUTH_COMPLETE_FIX.md
rm -f QUICK_FIX.md

echo "✅ Cleanup complete!"
echo "⚠️  Don't forget to:"
echo "   1. Update package.json (remove backend scripts)"
echo "   2. Uninstall backend dependencies"
echo "   3. Commit changes"
```

Make it executable and run:
```bash
chmod +x cleanup-backend.sh
./cleanup-backend.sh
```

### Option 2: Manual Cleanup
Run commands one by one:
```bash
# Step 1: Remove backend directories
rm -rf server/
rm -rf dist-server/
rm -rf src/domain/
rm -rf src/application/
rm -rf src/infrastructure/

# Step 2: Remove backend config
rm tsconfig.backend.json
rm fix-esm-imports.js

# Step 3: Remove backend docs (optional)
rm PYTHON_BACKEND_MIGRATION_ROADMAP.md
rm PYTHON_IMPLEMENTATION_GUIDE.md
rm START_PYTHON_MIGRATION.sh
rm PYTHON_MIGRATION_SUMMARY.md

# Step 4: Uninstall backend dependencies
npm uninstall express cors firebase-admin anthropic @types/express @types/cors

# Step 5: Test frontend still works
npm run dev
```

---

## Update .gitignore

Remove backend-specific entries:
```diff
- # Backend
- dist-server/
- *.js.map

# Keep frontend
dist/
node_modules/
```

---

## Final Steps

### 1. Test Everything
```bash
npm run dev
```

Verify:
- [ ] Frontend starts without errors
- [ ] Login works
- [ ] Can send messages
- [ ] All features functional

### 2. Commit Changes
```bash
git add -A
git commit -m "Remove old Node.js backend code - now using Python backend on Render"
git push
```

### 3. Update README.md

Update your README to reflect:
- Backend is now Python/FastAPI on Render
- Remove backend setup instructions
- Update API base URL info

---

## Rollback (If Needed)

If something goes wrong:
```bash
git reset --hard HEAD~1  # Go back one commit
npm install              # Reinstall all dependencies
```

---

## Benefits of Cleanup

✅ **Smaller repository** - Easier to navigate
✅ **Faster builds** - No backend compilation
✅ **Clearer purpose** - Pure frontend repo
✅ **Less confusion** - Only one backend (Python on Render)
✅ **Easier maintenance** - No backend code to maintain

---

## Summary

After cleanup, your repo structure will be:
```
Maeve/
├── src/
│   ├── components/      # React components
│   ├── pages/           # React pages
│   ├── presentation/    # API services & hooks
│   ├── services/        # Firebase service
│   ├── lib/             # Utilities
│   └── types/           # TypeScript types
├── public/              # Static assets
├── package.json         # Frontend dependencies only
├── vite.config.ts       # Vite config
├── tsconfig.json        # Frontend TypeScript config
└── README.md            # Updated documentation
```

Clean, simple, and focused on the frontend! 🎉
