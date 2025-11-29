# Adaptive Intelligent Socratic Method System

## Overview

This system transforms Maeve from a simple Q&A bot into a sophisticated legal reasoning coach that dynamically adapts to each user's expertise level and makes discovery feel easier than being told the answer.

## Core Philosophy

**Make thinking feel easier than memorization**

The goal is NOT to withhold information, but to guide users to insights so naturally that they feel smarter, not frustrated. Discovery should feel inevitable.

## System Architecture

### 1. Type System (`src/types/adaptive.ts`)

Comprehensive TypeScript types for:
- `ExpertiseLevel`: beginner | intermediate | advanced
- `QueryType`: analytical | drafting | concept | factual
- `ResponseQuality`: surface | moderate | deep | confused
- `AdaptationSignal`: Signals for accelerate, slow_down, provide_hint, celebrate, maintain
- `ConversationState`: Complete state tracking
- `UserProgress`: Metrics on learning progression
- `ConversationContext`: Topic and insight tracking

### 2. Expertise Detection (`src/services/expertiseDetector.ts`)

**Analyzes first user message to determine skill level:**

#### Beginner Indicators:
- Simple vocabulary, no legal terms
- "What is...?" "Define..." questions
- No context provided
- General confusion

#### Intermediate Indicators:
- Some legal terminology (duty, breach, consideration)
- Partial context: "How does X apply when Y?"
- References general principles
- Application-focused questions

#### Advanced Indicators:
- Precise legal language
- Citations or statutory references
- Nuanced, multi-factor questions
- Industry-specific terminology

**Scoring System:**
- Vocabulary sophistication (0-1)
- Legal terminology usage (0-1)
- Context provided (0-1)
- Question complexity (0-1)

Weighted formula determines expertise level with confidence score.

### 3. Response Analyzer (`src/services/responseAnalyzer.ts`)

**Evaluates user responses for:**

#### Depth of Reasoning:
- Causal language ("because", "therefore")
- Contrasting viewpoints ("however", "although")
- Multiple perspectives
- Implications and consequences
- Hypothetical scenarios
- Concrete examples

#### Accuracy Assessment:
- Mentions expected legal principles
- Avoids common misconceptions
- Uses legal terminology correctly

#### Adaptation Signal Generation:

**MASTERY** (quality='deep', accuracy>0.8):
→ Signal: ACCELERATE - Increase difficulty, introduce edge cases

**BREAKTHROUGH** (quality='deep', early in conversation):
→ Signal: CELEBRATE - Acknowledge insight, build confidence

**STRUGGLING** (quality='confused' or persistent 'surface'):
→ Signal: SLOW_DOWN - Provide scaffolding, use analogies

**STUCK BUT ENGAGED** (quality='moderate', low depth):
→ Signal: PROVIDE_HINT - Offer Level 1 hint

**OVERCONFIDENT** (quality='surface', very fast):
→ Signal: ACCELERATE - Challenge with complexity

### 4. Hint Provider System (`src/services/hintProvider.ts`)

**Progressive 3-Level Hint System:**

#### Level 1 - Gentle Nudges:
- "Think about who's affected by this..."
- "Consider the timing of events..."
- "What's the relationship between the parties?"

#### Level 2 - More Directed:
- "Remember, directors owe duties to the COMPANY, not shareholders..."
- "The key word in your question is 'reasonable'..."
- "This is similar to what we discussed about [topic]..."

#### Level 3 - Near Answer:
- "The principle rhymes with 'consideration'..."
- "Section 166 of the Companies Act might be relevant..."
- "Most lawyers would argue X because Y..."

**Topic-Specific Hints:**
- Consideration
- Negligence
- Contract Formation
- Fiduciary Duty
- Misrepresentation

### 5. Conversation State Manager (`src/services/conversationStateManager.ts`)

**Tracks throughout conversation:**

#### User Progress:
- Current expertise level (updates dynamically)
- Concepts understood
- Struggle points identified
- Time spent on topic
- Exchange count
- Response quality history
- Breakthrough moments
- Average response time
- Confidence indicators

#### Conversation Context:
- Current topic
- Related topics explored
- Key insights discovered
- User's own vocabulary (for mirroring)
- Misconceptions identified
- Learning trajectory
- Conversation goal

#### Functions:
- `initializeConversationState()`: Create new session
- `updateStateWithUserMessage()`: Process user input
- `updateStateWithResponseQuality()`: Track understanding
- `recordBreakthrough()`: Celebrate insights
- `updateTopicContext()`: Track topic changes
- `shouldCompleteConversation()`: Determine natural endpoint
- `getConversationSummary()`: Generate progress report

### 6. Conversation Flow Controller (`src/services/conversationFlowController.ts`)

**Determines next action:**

#### Actions:
- `continue_questioning`: Standard progression
- `provide_hint`: User needs scaffolding
- `synthesize`: Natural conclusion reached
- `celebrate`: Breakthrough moment
- `pivot_topic`: User stuck, try different angle

#### Exchange Limits:
- **Beginner**: 6-7 exchanges max
- **Intermediate**: 4-5 exchanges
- **Advanced**: 2-3 exchanges

**Early completion if user demonstrates mastery** (3+ deep responses)

### 7. Backend System Prompt (`server/index.js`)

**Comprehensive adaptive prompt that handles:**

#### Query Type Classification:

**1. ANALYTICAL QUERIES** (legal analysis)
- Beginner: 6-7 exchanges with gentle scaffolding
- Intermediate: 4-5 exchanges, skip basics
- Advanced: 2-3 exchanges, challenge immediately

**2. DRAFTING QUERIES** (document creation)
- Strategic phase: "What risks are you protecting against?"
- Scope phase: "Who should be protected? From what?"
- Draft phase: "What's your first line?"
- Review phase: "What scenarios does this NOT cover?"

**3. CONCEPT LEARNING** (understanding principles)
- Beginners: Start with analogies
- Intermediate: Test boundaries and exceptions
- Advanced: Distinguish nuances, apply case law

**4. FACTUAL QUERIES** (specific information)
- Give the fact, then add thinking question
- Don't torture users with Socratic method for simple facts

#### Edge Case Handling:

**FRUSTRATED USER**:
→ "I hear you. Let me approach this differently..."
→ Don't lecture, just adapt

**OVERCONFIDENT USER**:
→ "Interesting. What about [edge case]?"
→ Challenge with complexity

**TIME-PRESSED USER**:
→ "Quick version: [principle]. But here's why it matters: [question]"
→ Respect time, ensure comprehension

**CONFUSED USER**:
→ "Let's start fresh. Forget the jargon. [Simple scenario]"
→ Build from zero with analogies

## Implementation Status

### ✅ Completed:

1. **Type Definitions** - Complete type system for adaptive learning
2. **Expertise Detection** - Analyzes user messages for skill level
3. **Response Analyzer** - Evaluates user responses and generates signals
4. **Hint Provider** - Progressive 3-level hint system with topic-specific hints
5. **State Manager** - Tracks user progress and conversation context
6. **Flow Controller** - Determines next actions based on state
7. **Backend System Prompt** - Comprehensive adaptive Socratic prompt

### 🚧 In Progress:

8. **UI Integration** - ChatInterface updates with adaptive indicators
9. **Celebration Component** - Visual feedback for breakthroughs
10. **Adaptation Engine** - Real-time learning pattern analysis

### 📋 Remaining:

11. **Testing Framework** - Comprehensive test scenarios
12. **Demo Mode** - Showcase adaptive system capabilities
13. **Analytics Dashboard** - Track learning patterns

## How It Works

### User Journey Example:

#### Beginner User:
**User**: "What is consideration?"
**System**: Detects beginner ("what is" pattern, no legal terms)
- Exchange 1: "Imagine trading your lunch - what makes that fair?"
- Exchange 2-3: Test boundaries with examples
- Exchange 4-5: Guide to formal principle discovery
- Exchange 6: "You just discovered consideration yourself!" 🌟

#### Advanced User:
**User**: "How does Williams v Roffey Bros modify Stilk v Myrick regarding consideration in contract variations?"
**System**: Detects advanced (case citations, nuanced question)
- Exchange 1: "What's the practical benefit test?"
- Exchange 2: "How does this reconcile with pre-existing duty rule?"
- Exchange 3: User demonstrates mastery → End

## Key Differentiators

1. **Adaptive from First Exchange** - Assesses expertise immediately
2. **Respects User Time** - Economizes questions for advanced users
3. **Multiple Query Types** - Handles analysis, drafting, concepts, facts
4. **Progressive Hints** - 3 levels of scaffolding, not all-or-nothing
5. **Celebration of Insights** - Makes discovery feel rewarding
6. **Edge Case Handling** - Responds appropriately to frustration, time pressure, confusion
7. **Natural Endpoints** - Doesn't force arbitrary exchange counts

## Configuration

All thresholds are configurable:

```typescript
const ADAPTATION_CONFIG = {
  maxExchangesByExpertise: {
    beginner: 7,
    intermediate: 5,
    advanced: 3,
  },
  hintDelaySeconds: 5,
  celebrationThreshold: 0.85,
  frustrationThreshold: 0.7,
  difficultyAdjustmentRate: 0.15,
};
```

## Success Metrics

- ✅ Users feel challenged but not frustrated
- ✅ Discovery feels easier than memorization
- ✅ Each interaction builds genuine understanding
- ✅ Advanced users don't waste time on basics
- ✅ Beginners don't feel overwhelmed
- ✅ System feels like a brilliant tutor, not a quiz bot

## Usage

### Initialize Conversation:
```typescript
import { initializeConversationState } from './services/conversationStateManager';

const state = initializeConversationState('conversation-123');
```

### Analyze User Message:
```typescript
import { detectExpertise } from './services/expertiseDetector';
import { analyzeResponse } from './services/responseAnalyzer';

const expertise = detectExpertise(userMessage);
const analysis = analyzeResponse(userResponse, [], expertise.level, exchangeNumber);
```

### Get Next Action:
```typescript
import { determineNextAction } from './services/conversationFlowController';

const nextAction = determineNextAction(state, analysis.adaptationSignals);
```

### Provide Hint:
```typescript
import { generateHint } from './services/hintProvider';

const hint = generateHint(1, conversationContext, attemptNumber);
```

## Logs and Debugging

The system provides extensive console logging:

- 🎯 Expertise assessment results
- 📊 Response quality analysis
- 🌟 Breakthrough moments
- 🔄 Adaptation signals
- ⏱️ Exchange counts and timing

## Future Enhancements

1. **Machine Learning Integration** - Learn from successful teaching patterns
2. **Personalized Learning Paths** - Track individual user progress across sessions
3. **Collaborative Learning** - Peer-to-peer Socratic discussions
4. **Case Law Integration** - Dynamic case suggestions based on topic
5. **Visual Learning Aids** - Diagrams and flowcharts for complex concepts
6. **Mobile App** - Native mobile experience with voice interaction

## Contributing

This system is designed to be extended. To add new topics to the hint system:

```typescript
const TOPIC_HINTS = {
  'your-new-topic': {
    level1: ['gentle nudge 1', 'gentle nudge 2'],
    level2: ['directed hint 1', 'directed hint 2'],
    level3: ['near answer hint 1', 'near answer hint 2'],
  }
};
```

---

**Built with ❤️ to make legal reasoning education more effective and enjoyable.**
