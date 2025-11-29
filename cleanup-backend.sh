#!/bin/bash

echo "🧹 Starting Backend Cleanup..."
echo "======================================"
echo ""

# Create backup first
echo "📦 Creating backup branch..."
git add -A 2>/dev/null || true
git commit -m "Backup before backend cleanup" 2>/dev/null || true
echo ""

# 1. Remove backend directories
echo "🗑️  Removing backend directories..."
rm -rf server/
rm -rf dist-server/
rm -rf src/domain/
rm -rf src/application/
rm -rf src/infrastructure/
echo "   ✅ Backend directories removed"
echo ""

# 2. Remove backend configuration files
echo "🗑️  Removing backend config files..."
rm -f tsconfig.backend.json
rm -f fix-esm-imports.js
echo "   ✅ Backend config files removed"
echo ""

# 3. Remove backend documentation
echo "🗑️  Removing backend documentation..."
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
rm -f ARCHITECTURE_FLOW.md
rm -f REFACTORING_PLAN.md
rm -f SENIOR_ENGINEER_REFACTORING_COMPLETE.md
rm -f LEGACY_CODE_REMOVAL_GUIDE.md
rm -f RUN_HEXAGONAL_ARCHITECTURE.md
rm -f START_HEXAGONAL.sh
echo "   ✅ Backend documentation removed"
echo ""

# 4. Remove backend test scripts
echo "🗑️  Removing backend test scripts..."
rm -rf scripts/
echo "   ✅ Test scripts removed"
echo ""

echo "======================================"
echo "✅ Backend cleanup complete!"
echo ""
echo "⚠️  Next steps:"
echo "   1. Update package.json (remove backend scripts & dependencies)"
echo "   2. Clean up .env.local (remove backend configs)"
echo "   3. Run 'npm run dev' to test frontend"
echo "   4. Commit changes: git commit -m 'Remove Node.js backend - now using Python backend on Render'"
echo ""
