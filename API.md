# API Documentation

Base URL: `http://localhost:3000/api`

## Table of Contents
- [Authentication Endpoints](#authentication-endpoints)
- [Block Management Endpoints](#block-management-endpoints)
- [Data Models](#data-models)
- [Error Handling](#error-handling)

---

## Authentication Endpoints

### Send Email Verification Code

Send a verification code to the accountability partner's email.

**Endpoint:** `POST /api/code`

**Request Body:**
```json
{
  "email": "partner@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Email sent successfully"
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Email failed to send"
}
```

**Status Codes:**
- `200` - Success
- `500` - Server error (email sending failed)

---

### Verify Email Code

Verify the code sent to the accountability partner's email.

**Endpoint:** `POST /api/verify`

**Request Body:**
```json
{
  "code": "1234"
}
```

**Response (Success):**
```json
{
  "success": true
}
```

**Response (Failure):**
```json
{
  "success": false
}
```

**Status Codes:**
- `200` - Request processed (check `success` field)

**Notes:**
- Code is a 4-digit number
- Code is stored in server memory temporarily
- Multiple verification attempts are allowed

---

## Block Management Endpoints

### Block Sites

Set up website blocking rules with time limits.

**Endpoint:** `POST /api/block`

**Request Body:**
```json
{
  "uuid": "550e8400-e29b-41d4-a716-446655440000",
  "email": "partner@example.com",
  "list": [
    {
      "url": "youtube.com",
      "duration": 30
    },
    {
      "url": "facebook.com",
      "duration": 15
    }
  ]
}
```

**Field Descriptions:**
- `uuid` (string): Unique browser identifier from Chrome storage
- `email` (string): Accountability partner's email address
- `list` (array): Array of sites to block
  - `url` (string): Domain name without protocol
  - `duration` (number): Time limit in minutes

**Response:**
```json
{
  "success": true,
  "message": "Sites blocked successfully"
}
```

**Status Codes:**
- `200` - Sites blocked successfully

**Notes:**
- Creates a new user if UUID doesn't exist
- Updates existing user if UUID already exists
- Each site gets:
  - `duration`: Total time allowed (in minutes)
  - `currentLeft`: Remaining time (initialized to duration)
  - `block`: Boolean flag (initially `false`)

---

### Get Blocked Sites

Retrieve user's blocked sites and decrement time for the current domain.

**Endpoint:** `POST /api/getBlockedSites`

**Request Body:**
```json
{
  "uuid": "550e8400-e29b-41d4-a716-446655440000",
  "domain": "www.youtube.com"
}
```

**Field Descriptions:**
- `uuid` (string): User's unique browser identifier
- `domain` (string): Current domain being accessed

**Response:**
```json
[
  {
    "url": "youtube.com",
    "duration": 30,
    "currentLeft": 20,
    "block": false
  },
  {
    "url": "facebook.com",
    "duration": 15,
    "currentLeft": 0,
    "block": true
  }
]
```

**Error Response:**
```json
{
  "success": false,
  "message": "No such user exists"
}
```

**Status Codes:**
- `200` - Success

**Behavior:**
- Decrements `currentLeft` by 10 seconds for matching domain
- Sets `block` to `true` when `currentLeft` reaches 0 or below
- Matches exact domain or subdomains (e.g., `www.youtube.com` matches `youtube.com`)
- Called every 10 seconds by the background script

---

### Get Unblock Code

Send verification code to unlock a blocked site early.

**Endpoint:** `POST /api/getCode`

**Request Body:**
```json
{
  "uuid": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Email sent successfully"
}
```

**Error Response (User Not Found):**
```json
{
  "success": false,
  "message": "User not verified"
}
```

**Error Response (Email Failed):**
```json
{
  "success": false,
  "error": "Email failed to send"
}
```

**Status Codes:**
- `200` - Success
- `500` - Email sending failed

**Notes:**
- Sends code to the accountability partner email stored in user record
- Code is a different 4-digit number from initial verification
- Stored separately in server memory

---

### Verify Unblock Code

Verify the unblock code and refresh time limits.

**Endpoint:** `POST /api/verifyCode`

**Request Body:**
```json
{
  "uuid": "550e8400-e29b-41d4-a716-446655440000",
  "domain": "www.youtube.com",
  "codex": "1234"
}
```

**Field Descriptions:**
- `uuid` (string): User's unique browser identifier
- `domain` (string): Domain to unblock
- `codex` (string): Verification code received via email

**Response (Success):**
```json
{
  "success": true,
  "message": "Limit refreshed!"
}
```

**Response (User Not Found):**
```json
{
  "success": false,
  "message": "User not found"
}
```

**Response (Invalid Code):**
```json
{
  "success": false,
  "message": "Invalid code"
}
```

**Status Codes:**
- `200` - Request processed (check `success` field)

**Behavior:**
- Resets `currentLeft` to original `duration` for the matching domain
- Sets `block` to `false`
- Matches exact domain or subdomains

---

## Data Models

### User Schema

```javascript
{
  uuid: String,              // Unique browser identifier
  accemail: String,          // Accountability partner's email
  blockedSites: [            // Array of blocked sites
    {
      url: String,           // Domain name (e.g., "youtube.com")
      duration: Number,      // Total time limit in minutes
      currentLeft: Number,   // Remaining time in minutes
      block: Boolean         // Whether site is currently blocked
    }
  ]
}
```

**Field Details:**
- `uuid`: Generated by Chrome extension on first run, stored in Chrome local storage
- `accemail`: Email address where verification codes are sent
- `blockedSites`: Dynamic array updated as user blocks/unblocks sites
  - `currentLeft` decrements by 10 seconds (converted from minutes) each check
  - `block` becomes `true` when `currentLeft <= 0`

---

## Error Handling

### Common Errors

**MongoDB Connection Failed**
```
Status: 500
Message: Database connection error
```

**Email Service Error**
```json
{
  "success": false,
  "error": "Email failed to send"
}
```

**User Not Found**
```json
{
  "success": false,
  "message": "No such user exists"
}
```

**Invalid Verification Code**
```json
{
  "success": false,
  "message": "Invalid code"
}
```

### Error Prevention

- Always check `success` field in responses
- Validate UUID existence before blocking sites
- Ensure email is verified before allowing blocking
- Handle network errors in extension code

---

## Rate Limiting

Currently, there are **no rate limits** implemented. Consider adding rate limiting for:
- Email sending endpoints (prevent spam)
- Code verification attempts (prevent brute force)

---

## Example Usage

### Complete Flow Example

```javascript
// 1. Send verification code to partner
const verifyResponse = await fetch('http://localhost:3000/api/code', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'partner@example.com' })
});

// 2. Verify the code
const codeResponse = await fetch('http://localhost:3000/api/verify', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ code: '1234' })
});

// 3. Block sites
const blockResponse = await fetch('http://localhost:3000/api/block', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    uuid: 'user-uuid-here',
    email: 'partner@example.com',
    list: [
      { url: 'youtube.com', duration: 30 }
    ]
  })
});

// 4. Later: Get blocked sites (called by background script)
const sitesResponse = await fetch('http://localhost:3000/api/getBlockedSites', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    uuid: 'user-uuid-here',
    domain: 'www.youtube.com'
  })
});
const sites = await sitesResponse.json();

// 5. If blocked, request unblock code
const unblockCodeResponse = await fetch('http://localhost:3000/api/getCode', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ uuid: 'user-uuid-here' })
});

// 6. Verify unblock code
const unblockResponse = await fetch('http://localhost:3000/api/verifyCode', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    uuid: 'user-uuid-here',
    domain: 'www.youtube.com',
    codex: '5678'
  })
});
```

---

## Security Considerations

⚠️ **Current Implementation Notes:**

1. **Verification Codes in Memory**: Codes are stored in server memory and will be lost on server restart
2. **No Code Expiration**: Verification codes don't expire automatically
3. **No HTTPS**: Currently uses HTTP (should use HTTPS in production)
4. **No Authentication**: No JWT or session tokens; relies solely on UUID
5. **Email Credentials**: Stored in `.env` file (use secure secret management in production)

**Recommendations for Production:**
- Implement code expiration (e.g., 10 minutes)
- Store codes in Redis with TTL
- Add rate limiting to prevent abuse
- Use HTTPS for all communications
- Implement proper authentication tokens
- Add input validation and sanitization
- Use environment-specific configurations
