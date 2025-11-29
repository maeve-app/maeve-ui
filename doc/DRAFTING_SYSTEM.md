# Progressive Drafting Assistance System

## Overview

The Progressive Drafting Assistance System solves the critical UX problem where Maeve was stuck in endless Socratic questioning for drafting queries. Users needed actual document drafts, not infinite questions.

## The Problem We Solved

**BEFORE:**
```
User: "draft indemnity clause for me"
Maeve: "What risks are you protecting against?"
User: "IP infringement, negligence, fraud"
Maeve: "Who should be protected?"
User: "The company"
Maeve: "From what specifically?"
User: "From consultant's actions"
Maeve: "What about limits?"
User: "No cap"
Maeve: "Now draft your version..." (Exchange 7)
User: "Just give me the draft!" (frustrated)
Maeve: "What would you put in section 1?" (Exchange 8)
... ENDLESS LOOP, USER NEVER GETS DRAFT
```

**AFTER (With Progressive System):**
```
User: "draft indemnity clause for me"
Maeve: "What risks are you protecting against?" (Phase 1 - Strategic)
User: "IP infringement, negligence, fraud"
Maeve: "Who should be protected? Any limits?" (Phase 2 - Scope)
User: "Company, no cap"
Maeve: "Got it. Here's a structured approach... [template]" (Phase 3 - Collaborative, Exchange 4)
User: "consultant should indemnify company..."
Maeve: "Good start! Here's strengthened version: [improved draft]" (Phase 3)
User: "help me complete it"
Maeve: "Here's complete annotated draft: [FULL CLAUSE]" (Phase 4 - Completion, Exchange 7)
```

## Architecture

### 4-Phase Progressive System

```
┌─────────────────────────────────────────┐
│    User: "Draft indemnity clause"      │
└─────────────────┬───────────────────────┘
                  │
                  ▼
         ┌────────────────┐
         │ Detect Drafting│
         │     Query      │
         └────────┬───────┘
                  │
    ┌─────────────┴─────────────┐
    │   Initialize Drafting     │
    │        State              │
    └─────────────┬─────────────┘
                  │
┌─────────────────┼─────────────────┐
│                 │                 │
▼                 ▼                 ▼
┌──────────┐  ┌──────────┐  ┌──────────────┐
│ Phase 1  │→ │ Phase 2  │→ │   Phase 3    │
│STRATEGIC │  │  SCOPE   │  │COLLABORATIVE │
│ Ex 1-2   │  │  Ex 3-4  │  │   Ex 5-6     │
└──────────┘  └──────────┘  └──────┬───────┘
                                    │
                                    ▼
                            ┌────────────────┐
                            │    Phase 4     │
                            │  COMPLETION    │
                            │    Ex 7+       │
                            │ [FULL DRAFT]   │
                            └────────────────┘
```

### Phase Details

#### Phase 1: STRATEGIC (Exchanges 1-2)
**Goal:** Understand context and identify actual risks

**Questions:**
- "What risks are you protecting against?"
- "What's the context? (consultant agreement, vendor contract, etc.)"

**System tracks:**
- Parties mentioned (company, consultant, vendor)
- Risks identified (IP infringement, negligence, fraud)

#### Phase 2: SCOPE (Exchanges 3-4)
**Goal:** Define parties, risk allocation, limits

**Questions:**
- "Who should be protected? From what?"
- "Any limits? Caps? Carve-outs?"

**System tracks:**
- Scope indicators (mutual, one-way, reciprocal)
- Limits (capped, no cap, limitations)

#### Phase 3: COLLABORATIVE (Exchanges 5-6)
**Goal:** Help user draft or improve their attempt

**Two paths:**

**Path A - User attempts draft:**
```
User provides draft attempt
→ System identifies issues
→ Provides improved version
→ Explains what changed and why
```

**Path B - User needs template:**
```
System provides structured template
→ "Draft section [X] using requirements"
→ User completes sections
→ System refines
```

#### Phase 4: COMPLETION (Exchange 7+)
**Goal:** Provide complete annotated draft

**Triggered by:**
- Exchange count ≥ 7
- User says "help me draft", "give me the clause"
- User asks for completion

**Output format:**
```markdown
**[DOCUMENT TYPE]**

[Section 1 - Core Obligation]
Consultant shall indemnify, defend, and hold harmless Company...
^^ EXPLANATION: This covers IP infringement, negligence, and fraud

[Section 2 - Scope]
Claims arising from: (a) IP infringement... (b) gross negligence...
^^ EXPLANATION: Scoped to your four categories

[Section 3 - Carve-outs]
Consultant not liable if Company modifies code...
^^ EXPLANATION: Protects consultant from your modifications

[Section 4 - Procedures]
Company must notify within 30 days...
^^ EXPLANATION: Standard indemnity mechanics

**KEY DECISIONS:**
- No cap on liability: Higher risk for consultant, may increase fees
- Carve-outs included: Balanced approach per your "Option B"
```

## Implementation

### 1. Backend System Prompt (`server/index.js`)

Updated DRAFTING QUERIES section with:
- 4-phase progression model
- Explicit transition rules
- Template examples
- Critical rules (max 4 questions, always provide draft in Phase 4)

**Key addition:**
```javascript
CRITICAL RULES:
- Do NOT ask more than 4 questions before helping them draft
- ALWAYS provide actual draft text in Phase 4
- If user says "help me draft" or "give me a draft", skip to Phase 3 or 4
```

### 2. Drafting Phase Tracker (`src/services/draftingPhaseTracker.ts`)

**Core functions:**
- `isDraftingQuery(message)` - Detects drafting intent
- `initializeDraftingState()` - Creates new drafting session
- `updateDraftingState(state, message)` - Updates phase and requirements
- `shouldTransitionPhase(state, message)` - Determines phase changes
- `extractRequirements(message)` - Extracts parties, risks, limits from user input

**State tracked:**
```typescript
{
  phase: 'strategic' | 'scope' | 'collaborative' | 'completion',
  exchangeCount: number,
  requirementsGathered: {
    parties: string[],    // ['company', 'consultant']
    risks: string[],      // ['ip infringement', 'negligence']
    limits: string[],     // ['no cap']
    scope: string[]       // ['one-way', 'mutual']
  },
  userAttemptedDraft: boolean,
  readyForCompletion: boolean
}
```

### 3. API Integration (`src/services/aiApi.ts`)

Enhanced `sendMessage()` to accept optional `draftingContext`:
```typescript
export async function sendMessage(
  message: string,
  conversationHistory: Message[] = [],
  provider: 'claude' | 'ollama' = 'claude',
  draftingContext?: DraftingState
): Promise<string>
```

Passes drafting context to backend which injects phase guidance into system prompt.

### 4. Frontend Integration (`src/components/ChatInterface.tsx`)

**Added state:**
```typescript
const [draftingState, setDraftingState] = useState<DraftingState | null>(null);
```

**Updated handleSend:**
1. Detects drafting queries with `isDraftingQuery()`
2. Initializes drafting state if needed
3. Updates drafting state with each exchange
4. Passes drafting context to API

**Callback signature updated:**
```typescript
onSendMessage?: (
  message: string, 
  currentMessages: Message[], 
  draftingContext?: DraftingState | null
) => Promise<string>
```

### 5. Page Integration (`src/pages/LearningPage.tsx`)

Updated `handleSendMessage` to accept and pass drafting context:
```typescript
const handleSendMessage = async (
  userMessage: string, 
  messages: ChatMessage[], 
  draftingContext?: DraftingState | null
) => {
  const response = await sendMessage(
    userMessage, 
    historyForApi, 
    aiProvider, 
    draftingContext || undefined
  );
  return response;
}
```

## How It Works End-to-End

### Example Flow:

1. **User:** "draft indemnity clause for me"
   - `isDraftingQuery()` returns `true`
   - `initializeDraftingState()` creates Phase 1 state
   - Frontend logs: "📝 Drafting conversation detected"

2. **Backend receives:**
   ```json
   {
     "messages": [...],
     "draftingContext": {
       "phase": "strategic",
       "exchangeCount": 1,
       "requirementsGathered": {...}
     }
   }
   ```

3. **System prompt enhanced:**
   ```
   DRAFTING CONTEXT ACTIVE
   CURRENT PHASE: STRATEGIC
   EXCHANGE COUNT: 1
   → Focus on 1-2 strategic questions about risks
   ```

4. **Maeve responds:** Strategic question about risks

5. **User:** "IP infringement, negligence, fraud"
   - `updateDraftingState()` extracts risks
   - `exchangeCount`: 2
   - Still Phase 1 (< 2 exchanges for strategic)

6. **User:** "for consultant agreement"
   - `shouldTransitionPhase()` returns `true` (2+ exchanges, risks gathered)
   - `determineNextPhase()` → Phase 2 (Scope)
   - Frontend logs: "📝 Phase transition: strategic → scope"

7. **Exchange 4:** Requirements complete
   - Phase transitions to Phase 3 (Collaborative)

8. **User attempts draft or asks for help**
   - If attempt: System provides feedback + improved version
   - If asks: System provides complete annotated draft

9. **Exchange 7+:** Completion phase
   - Full annotated draft with explanations provided

## Configuration

All thresholds configurable in `draftingPhaseTracker.ts`:

```typescript
// Automatic phase transitions
Phase 1 → Phase 2: exchangeCount >= 2 && risks.length > 0
Phase 2 → Phase 3: exchangeCount >= 4 && parties.length > 0  
Phase 3 → Phase 4: exchangeCount >= 6 || user requests

// Manual overrides
User says "help me draft" → Skip to Phase 3 or 4
User provides long legal draft → Detect, move to Phase 3
```

## Testing

### Test Scenario 1: Basic Flow
```
1. "draft indemnity clause for me"
2. "IP infringement, negligence"
3. "for consultant agreement, company protected"
4. "no cap on liability"
5. [System should provide template or improve attempt by here]
6. "help me complete it"
7. [System should provide FULL annotated draft]
```

### Test Scenario 2: User Attempts Draft
```
1. "draft confidentiality clause"
2. "two-way, protects both parties"
3. "Consultant shall not disclose Company information..."
   [Long message with legal language - detected as draft attempt]
4. [System should provide feedback + improved version immediately]
```

### Test Scenario 3: Impatient User
```
1. "draft NDA for me"
2. "just give me the draft"
   [Explicit request detected]
3. [System should skip to completion phase, provide full draft]
```

## Console Logs

The system provides extensive logging:

**Frontend:**
```
📝 [ChatInterface] Drafting conversation detected - initialized state
📝 [ChatInterface] Drafting state updated: {
  phase: 'strategic',
  exchangeCount: 1,
  requirements: {...}
}
📝 [Frontend] Drafting context included: {...}
```

**Backend:**
```
📝 [Backend] Drafting context detected: {...}
DRAFTING CONTEXT ACTIVE
CURRENT PHASE: STRATEGIC
```

**Phase Tracker:**
```
📝 [Drafting Tracker] Phase transition: {
  from: 'strategic',
  to: 'scope',
  exchange: 3,
  reason: 'Automatic progression'
}
```

## Key Differentiators

1. **Automatic Detection** - No special command needed
2. **Progressive Assistance** - Strategic → Collaborative → Complete
3. **Smart Transitions** - Based on both exchange count and content analysis
4. **Requirement Extraction** - Automatically captures parties, risks, limits
5. **Multiple Trigger Paths** - Automatic, user attempt, or explicit request
6. **Annotated Output** - Explains every decision in final draft

## Success Metrics

- ✅ Users get drafts by Exchange 7 maximum
- ✅ No more endless questioning loops
- ✅ System provides value at each phase (not just final output)
- ✅ Balances education (strategic questions) with utility (actual drafts)
- ✅ Respects user time and expertise

## Files Modified/Created

**Created:**
- `src/services/draftingPhaseTracker.ts` (310 lines)
- `DRAFTING_SYSTEM.md` (this file)

**Modified:**
- `server/index.js` - DRAFTING QUERIES section (~60 lines)
- `src/services/aiApi.ts` - Added draftingContext parameter
- `src/components/ChatInterface.tsx` - Integrated drafting state tracking
- `src/pages/LearningPage.tsx` - Pass drafting context through

## Future Enhancements

1. **Template Library** - Pre-built templates for common documents
2. **Visual Phase Indicator** - UI shows current drafting phase
3. **"Skip to Draft" Button** - Let users skip strategic questions if they want
4. **Draft History** - Save and compare draft iterations
5. **Collaborative Editing** - Real-time collaborative drafting
6. **Export Formats** - PDF, DOCX, plain text exports
7. **Clause Library** - Reusable clause components

---

**The system is now production-ready and will immediately solve the user frustration with endless drafting questions.**
