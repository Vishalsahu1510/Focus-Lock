# FocusLock Architecture

This document provides a comprehensive overview of the FocusLock system architecture, including component interactions, data flow, and technical design decisions.

## Table of Contents
- [System Overview](#system-overview)
- [Architecture Diagram](#architecture-diagram)
- [Component Details](#component-details)
- [Data Flow](#data-flow)
- [Database Schema](#database-schema)
- [Extension Architecture](#extension-architecture)
- [Security Model](#security-model)

---

## System Overview

FocusLock is a distributed system consisting of:
1. **Chrome Extension** (Client): Runs in the user's browser
2. **Express Backend** (Server): Handles business logic and data persistence
3. **MongoDB Database**: Stores user data and blocking rules
4. **Email Service**: Sends verification codes via Gmail

The system uses a **polling architecture** where the extension periodically checks for blocked sites and updates time limits.

---

## Architecture Diagram

```mermaid
graph TB
    subgraph "Chrome Browser"
        Popup[Popup UI<br/>popup.html/js]
        Background[Background Service Worker<br/>background.js]
        Content[Content Script<br/>contentScript.js]
        Storage[Chrome Local Storage<br/>UUID]
    end
    
    subgraph "Backend Server"
        API[Express API<br/>server.js]
        AuthCtrl[Auth Controller<br/>authController.js]
        BlockCtrl[Block Controller<br/>blockController.js]
        Mailer[Mailer Utility<br/>mailer.js]
    end
    
    subgraph "External Services"
        MongoDB[(MongoDB Atlas<br/>User Data)]
        Gmail[Gmail SMTP<br/>Email Service]
    end
    
    Popup -->|User Input| Background
    Background -->|Check Sites| API
    Background -->|Inject Overlay| Content
    Content -->|Request Code| API
    Popup -->|CRUD Operations| API
    
    API --> AuthCtrl
    API --> BlockCtrl
    AuthCtrl --> Mailer
    BlockCtrl --> Mailer
    BlockCtrl --> MongoDB
    Mailer --> Gmail
    
    Storage -.->|UUID| Background
    Storage -.->|UUID| Popup
    Storage -.->|UUID| Content
    
    Gmail -->|Verification Email| User((Accountability<br/>Partner))
```

---

## Component Details

### Chrome Extension Components

#### 1. Popup (popup.html/js)

**Purpose**: User interface for configuring blocked sites

**Responsibilities**:
- Collect user input (URLs, time limits)
- Verify accountability partner email
- Submit blocking configuration to backend
- Display success/error messages

**Key Features**:
- Dynamic URL input rows (add/remove)
- Email verification workflow
- Form validation
- UUID generation on first use

**Communication**:
- Sends requests to backend API
- Reads UUID from Chrome storage
- No direct communication with background script

---

#### 2. Background Service Worker (background.js)

**Purpose**: Monitors active tabs and enforces blocking rules

**Responsibilities**:
- Poll backend every 10 seconds for blocked sites
- Track current domain of active tab
- Inject blocking overlay when limits exceeded
- Manage blocking state in memory

**Key Features**:
- **Polling Interval**: 10 seconds
- **In-Memory State**: `blockedSites` array and `current` Map
- **Tab Monitoring**: Listens to `onUpdated` and `onCreated` events
- **Message Handling**: Receives "REFRESH_LIMIT" from content script

**Data Structures**:
```javascript
blockedSites = [
  { url: "youtube.com", duration: 30, currentLeft: 20, block: false }
]
current = Map {
  "youtube.com" => true  // Indicates overlay is shown
}
```

---

#### 3. Content Script (contentScript.js)

**Purpose**: Display blocking overlay and handle unblock flow

**Responsibilities**:
- Receive "BLOCKED_SITE" messages from background
- Render full-page blocking overlay
- Request unblock verification code
- Submit code and refresh page on success

**UI Elements**:
```
┌─────────────────────────────────┐
│   Your limit is over.           │
│                                 │
│  [Get code to refresh limits]   │
│                                 │
│  [Enter code input]             │
│  [Submit button]                │
│  Status message                 │
└─────────────────────────────────┘
```

**Communication**:
- Receives messages from background script
- Sends requests to backend API
- Sends "REFRESH_LIMIT" message to background on success

---

### Backend Components

#### 1. Server (server.js)

**Purpose**: Main Express application entry point

**Configuration**:
- Port: 3000 (default)
- CORS: Enabled for all origins
- Body Parser: JSON
- Database: Auto-connects on startup

**Routes**:
- `/api/*` - All API endpoints
- `/` - Health check endpoint

---

#### 2. Auth Controller (authController.js)

**Purpose**: Handle email verification for initial setup

**State Management**:
```javascript
let code;           // 4-digit verification code
let accountEmail;   // Email being verified
```

**Functions**:
- `sendCode(req, res)` - Generate and send verification code
- `verifyCode(req, res)` - Validate user-submitted code

**Limitations**:
- ⚠️ State stored in memory (lost on restart)
- ⚠️ No code expiration
- ⚠️ Single concurrent verification

---

#### 3. Block Controller (blockController.js)

**Purpose**: Manage site blocking, time tracking, and unblocking

**State Management**:
```javascript
let code2;  // 4-digit unblock verification code
```

**Functions**:
- `blockSites(req, res)` - Create/update user blocking rules
- `getBlockedSites(req, res)` - Retrieve sites and decrement time
- `getCodeForUnblock(req, res)` - Send unblock code to partner
- `verifyUnblockCode(req, res)` - Validate code and refresh limits

**Time Decrement Logic**:
```javascript
// Every 10 seconds for matching domain:
block.currentLeft -= 10  // Decrement in minutes (0.167 minutes ≈ 10s)
if (block.currentLeft <= 0) {
  block.block = true
}
```

---

#### 4. Mailer Utility (mailer.js)

**Purpose**: Send verification emails via Gmail SMTP

**Configuration**:
```javascript
service: 'gmail'
auth: {
  user: process.env.EMAIL_USER,
  pass: process.env.EMAIL_PASS  // App Password
}
```

**Functions**:
- `sendVerificationEmail(email, code)` - Send email with code
- `generateCode()` - Generate random 4-digit number

---

## Data Flow

### Initial Setup Flow

```mermaid
sequenceDiagram
    participant U as User
    participant P as Popup
    participant BE as Backend
    participant DB as MongoDB
    participant E as Partner Email
    
    U->>P: Enter sites & partner email
    P->>BE: POST /api/code {email}
    BE->>E: Send verification code
    E-->>U: Email with code
    U->>P: Enter code
    P->>BE: POST /api/verify {code}
    BE-->>P: {success: true}
    U->>P: Click "Block"
    P->>BE: POST /api/block {uuid, email, list}
    BE->>DB: Save user & blocked sites
    BE-->>P: {success: true}
```

### Blocking Enforcement Flow

```mermaid
sequenceDiagram
    participant BG as Background
    participant BE as Backend
    participant DB as MongoDB
    participant CS as Content Script
    
    loop Every 10 seconds
        BG->>BE: POST /api/getBlockedSites {uuid, domain}
        BE->>DB: Find user & update currentLeft
        DB-->>BE: Updated blocked sites
        BE-->>BG: [{url, currentLeft, block}]
        
        alt Site is blocked
            BG->>CS: Send BLOCKED_SITE message
            CS->>CS: Show overlay
        end
    end
```

### Unblock Flow

```mermaid
sequenceDiagram
    participant U as User
    participant CS as Content Script
    participant BE as Backend
    participant E as Partner Email
    participant BG as Background
    
    U->>CS: Click "Get code"
    CS->>BE: POST /api/getCode {uuid}
    BE->>E: Send unblock code
    E-->>U: Email with code
    U->>CS: Enter code
    CS->>BE: POST /api/verifyCode {uuid, domain, codex}
    BE-->>CS: {success: true}
    CS->>BG: Send REFRESH_LIMIT message
    BG->>BG: Remove from current Map
    CS->>CS: Reload page
```

---

## Database Schema

### User Collection

```javascript
{
  _id: ObjectId("..."),
  uuid: "550e8400-e29b-41d4-a716-446655440000",
  accemail: "partner@example.com",
  blockedSites: [
    {
      url: "youtube.com",
      duration: 30,           // Original limit in minutes
      currentLeft: 20,        // Remaining time in minutes
      block: false            // Blocking active flag
    },
    {
      url: "facebook.com",
      duration: 15,
      currentLeft: 0,
      block: true
    }
  ]
}
```

**Indexes**:
- `uuid` - Should be indexed for fast lookups (not currently implemented)

**Schema Notes**:
- No timestamps (consider adding `createdAt`, `updatedAt`)
- No user authentication (relies on UUID)
- Array of blocked sites stored per user

---

## Extension Architecture

### Chrome Extension Manifest V3

```json
{
  "manifest_version": 3,
  "permissions": [
    "tabs",           // Read tab URLs
    "storage",        // Store UUID
    "webNavigation",  // Monitor navigation
    "notifications",  // Show notifications
    "scripting"       // Inject content scripts
  ],
  "host_permissions": ["<all_urls>"],
  "background": {
    "service_worker": "background.js"
  },
  "content_scripts": [
    {
      "matches": ["<all_urls>"],
      "js": ["contentScript.js"]
    }
  ]
}
```

### Communication Patterns

#### 1. Chrome Storage
```javascript
// Set UUID on first run
chrome.storage.local.set({ uuid: crypto.randomUUID() })

// Retrieve UUID
chrome.storage.local.get(['uuid'], (result) => {
  const uuid = result.uuid
})
```

#### 2. Message Passing
```javascript
// Background → Content Script
chrome.tabs.sendMessage(tabId, {
  type: "BLOCKED_SITE",
  domain: "youtube.com"
})

// Content Script → Background
chrome.runtime.sendMessage({
  type: "REFRESH_LIMIT",
  domain: "youtube.com"
})
```

---

## Security Model

### Current Security Measures

✅ **UUID-Based Identification**
- Each browser instance has a unique UUID
- UUID stored in Chrome local storage
- Prevents cross-browser access

✅ **Email Verification**
- Requires accountability partner email
- Two-factor verification (initial + unblock)
- Codes sent to partner, not user

✅ **Server-Side Validation**
- Verification codes validated on server
- Time limits enforced server-side
- Client cannot bypass blocking logic

### Security Limitations

⚠️ **No Authentication Tokens**
- UUID is the only authentication
- No JWT or session management
- Anyone with UUID can access user data

⚠️ **Verification Codes in Memory**
- Codes lost on server restart
- No persistence or expiration
- Potential race conditions with multiple users

⚠️ **HTTP Only**
- Data transmitted without encryption
- Vulnerable to man-in-the-middle attacks
- Credentials visible in network traffic

⚠️ **No Input Validation**
- Email addresses not validated
- URLs not sanitized
- Potential for injection attacks

⚠️ **CORS Wide Open**
- All origins allowed
- No origin verification
- Vulnerable to CSRF attacks

### Recommendations

1. **Add HTTPS** - Use SSL/TLS for all communications
2. **Implement JWT** - Replace UUID-only auth with proper tokens
3. **Add Rate Limiting** - Prevent brute force and spam
4. **Validate Inputs** - Sanitize all user inputs
5. **Store Codes in Redis** - Use TTL for automatic expiration
6. **Restrict CORS** - Whitelist specific origins
7. **Add Logging** - Track authentication attempts
8. **Implement CSP** - Add Content Security Policy headers

---

## Performance Considerations

### Polling Frequency

**Current**: 10-second intervals

**Trade-offs**:
- ✅ Fast response to time limit changes
- ✅ Accurate time tracking
- ❌ High API request volume (360 requests/hour per user)
- ❌ Increased server load with many users

**Alternatives**:
- WebSockets for real-time updates
- Server-sent events (SSE)
- Longer polling intervals (30-60 seconds)

### Database Queries

**Current Approach**:
- `findOne` on every poll
- `updateOne` on every poll
- No connection pooling

**Optimizations**:
- Add UUID index
- Use Redis for frequently accessed data
- Batch updates
- Connection pooling

### Memory Usage

**Client Side**:
- Minimal storage (UUID only)
- Blocked sites array in background script memory

**Server Side**:
- ⚠️ Verification codes in memory (unbounded)
- No cleanup mechanism
- Potential memory leak with many users

---

## Technology Choices

| Component | Technology | Justification |
|-----------|-----------|---------------|
| Extension Framework | Vanilla JS | Lightweight, no build step |
| Manifest Version | V3 | Latest Chrome standard |
| Backend Framework | Express | Simple, widely adopted |
| Database | MongoDB | Flexible schema for blocked sites array |
| Email Service | Nodemailer + Gmail | Easy setup, reliable delivery |
| Authentication | UUID-based | Simple implementation (should upgrade) |

---

## Future Enhancements

### Phase 1: Security & Reliability
- [ ] Add HTTPS support
- [ ] Implement JWT authentication
- [ ] Store verification codes in Redis with TTL
- [ ] Add rate limiting
- [ ] Input validation and sanitization

### Phase 2: Features
- [ ] Daily/weekly usage statistics
- [ ] Multiple accountability partners
- [ ] Custom time windows (e.g., block only during work hours)
- [ ] Browser sync across devices
- [ ] Whitelist mode (block all except allowed sites)

### Phase 3: Scalability
- [ ] WebSocket connections instead of polling
- [ ] Horizontal scaling with load balancer
- [ ] Caching layer (Redis)
- [ ] Database sharding by UUID prefix
- [ ] CDN for static assets

---

**Last Updated**: February 2026  
**Version**: 1.0
