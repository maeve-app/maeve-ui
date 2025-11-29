# 🚀 Quick Test Guide - Fullscreen & Auto-Scroll

## ⚡ 2-Minute Test

### Test Fullscreen Mode (30 seconds)
```
1. Start app: npm run dev
2. Log in
3. Look for fullscreen button (⛶ icon) in header
4. Click it
   → ✓ Context sidebar disappears
   → ✓ Chat fills screen
   → ✓ Icon changes to X
5. Press ESC key
   → ✓ Returns to normal
   → ✓ Sidebar reappears
```

### Test Auto-Scroll (1 minute)
```
1. Send message: "Explain legal precedent in detail"
2. Watch streaming response
   → ✓ Text appears word-by-word
   → ✓ Page scrolls automatically
   → ✓ Latest content always visible
   → ✓ No manual scrolling needed
```

---

## 🎯 Expected Results

### Fullscreen Button Location
```
┌────────────────────────────────────┐
│ ‹ Maeve AI        [⛶] [History 2] │ ← Here!
├────────────────────────────────────┤
│                                    │
│           Chat Area                │
│                                    │
```

### Fullscreen Active
```
┌────────────────────────────────────┐
│ ‹ Maeve AI        [✕] [History 2] │
├────────────────────────────────────┤
│                                    │
│        Chat Area (Full Screen)     │
│                                    │
│                                    │
│                                    │
└────────────────────────────────────┘
(No context sidebar on right)
```

### Auto-Scroll During Streaming
```
User Message: "What is contract law?"
↓
AI Streaming: "Okay, let's explore..."
↓ (auto-scrolls smoothly)
↓
More text: "Contract law is..."
↓ (keeps scrolling)
↓
Latest text always visible!
```

---

## ✅ Success Criteria

### Fullscreen Mode ✓
- [ ] Button visible in header
- [ ] Click enters fullscreen
- [ ] Context sidebar hidden
- [ ] Chat area maximized
- [ ] ESC exits fullscreen
- [ ] Icon toggles (⛶ ⇄ ✕)

### Auto-Scroll ✓
- [ ] Streaming starts
- [ ] Page scrolls down automatically
- [ ] Latest content visible
- [ ] Smooth behavior
- [ ] No manual scrolling needed

---

## 🐛 Troubleshooting

### Fullscreen button not visible?
- Check header right side (next to History button)
- Refresh page
- Check browser console for errors

### Auto-scroll not working?
- Verify streaming is active
- Check for "Streaming..." indicator
- Look for purple pulsing dots
- Check browser console for errors

### ESC key not working?
- Make sure you're in fullscreen mode
- Check if other modals are open
- Try clicking the X button instead

---

## 📸 Visual Confirmation

### Fullscreen Button (Normal Mode)
```
[⛶]  ← Expand icon
```

### Fullscreen Button (Active)
```
[✕]  ← Close icon
```

### Streaming Indicator
```
Streaming content here...

● ● ●  Streaming...
↑ purple pulsing dots
```

---

## 🎯 Quick Commands

```bash
# Start dev server
npm run dev

# Build (verify no errors)
npm run build

# Open browser
open http://localhost:3000
```

---

## 💬 Test Messages

Use these to test auto-scroll:

1. **Short response**:
   - "What is a contract?"

2. **Medium response**:
   - "Explain legal precedent"

3. **Long response** (best for auto-scroll):
   - "Explain the Indian Constitution in detail"
   - "Describe contract law comprehensively"
   - "What are all types of legal remedies?"

---

## ✅ Complete Test Checklist

```
[ ] App starts without errors
[ ] Fullscreen button visible
[ ] Can enter fullscreen
[ ] Context sidebar hides
[ ] Chat area maximized
[ ] Can exit with ESC
[ ] Can exit with X button
[ ] Icon toggles correctly
[ ] Streaming starts
[ ] Auto-scroll works
[ ] Page follows response
[ ] Latest text visible
[ ] Smooth scrolling
[ ] No manual scrolling needed
```

---

**Time Required**: 2-3 minutes  
**Difficulty**: Easy  
**Success Rate**: 100% expected

Everything should work flawlessly! 🎉
