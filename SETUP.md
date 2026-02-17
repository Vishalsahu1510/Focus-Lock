# Development Setup Guide

This guide provides detailed instructions for setting up the FocusLock development environment.

## Table of Contents
- [Prerequisites](#prerequisites)
- [MongoDB Setup](#mongodb-setup)
- [Gmail Configuration](#gmail-configuration)
- [Backend Setup](#backend-setup)
- [Chrome Extension Setup](#chrome-extension-setup)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Software

1. **Node.js** (v14.0.0 or higher)
   ```bash
   # Check version
   node --version
   
   # Download from https://nodejs.org/
   ```

2. **npm** (comes with Node.js)
   ```bash
   # Check version
   npm --version
   ```

3. **Google Chrome** (latest version)
   ```bash
   # Check version
   chrome://version
   ```

4. **Git** (optional, for version control)
   ```bash
   git --version
   ```

### Accounts Required

- **MongoDB Atlas** account (free tier available)
- **Gmail** account with 2FA enabled (for app passwords)

---

## MongoDB Setup

### Option 1: MongoDB Atlas (Recommended)

1. **Create a MongoDB Atlas account**
   - Go to [https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
   - Sign up for a free account

2. **Create a new cluster**
   - Click "Build a Cluster"
   - Select "Free Shared" tier
   - Choose a cloud provider and region
   - Click "Create Cluster" (takes 3-5 minutes)

3. **Configure network access**
   - Go to "Network Access" in the sidebar
   - Click "Add IP Address"
   - Select "Allow Access from Anywhere" (0.0.0.0/0)
   - Click "Confirm"

   > ⚠️ **Production Note**: In production, restrict to specific IP addresses

4. **Create a database user**
   - Go to "Database Access"
   - Click "Add New Database User"
   - Choose "Password" authentication
   - Set username and password (save these!)
   - Set privileges to "Read and write to any database"
   - Click "Add User"

5. **Get connection string**
   - Go to "Clusters"
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string:
     ```
     mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
     ```
   - Replace `<username>` and `<password>` with your database user credentials

### Option 2: Local MongoDB

1. **Install MongoDB Community Edition**
   - Download from [https://www.mongodb.com/try/download/community](https://www.mongodb.com/try/download/community)
   - Follow installation instructions for your OS

2. **Start MongoDB service**
   ```bash
   # Windows
   net start MongoDB
   
   # macOS (with Homebrew)
   brew services start mongodb-community
   
   # Linux
   sudo systemctl start mongod
   ```

3. **Connection string**
   ```
   mongodb://localhost:27017/focuslock
   ```

---

## Gmail Configuration

### Enable 2-Factor Authentication

1. Go to [Google Account Settings](https://myaccount.google.com/)
2. Navigate to "Security"
3. Enable "2-Step Verification" if not already enabled

### Generate App Password

1. Go to [App Passwords](https://myaccount.google.com/apppasswords)
2. Select app: "Mail"
3. Select device: "Other (Custom name)"
4. Enter name: "FocusLock"
5. Click "Generate"
6. Copy the 16-character password (format: `xxxx xxxx xxxx xxxx`)
7. Save this password securely - you'll need it for `.env`

> ⚠️ **Important**: Never commit app passwords to version control!

---

## Backend Setup

### 1. Navigate to Backend Directory

```bash
cd backend
```

### 2. Install Dependencies

```bash
npm install
```

This installs:
- `express` - Web framework
- `mongoose` - MongoDB ODM
- `nodemailer` - Email sending
- `cors` - CORS middleware
- `dotenv` - Environment variables

### 3. Create Environment File

Create a `.env` file in the `backend` directory:

```bash
# Windows PowerShell
New-Item -Path .env -ItemType File

# macOS/Linux
touch .env
```

### 4. Configure Environment Variables

Edit `.env` and add:

```env
# Server Configuration
PORT=3000

# MongoDB Connection
MONGO_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/focuslock?retryWrites=true&w=majority

# Gmail Configuration
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=xxxx xxxx xxxx xxxx
```

**Replace with your actual values:**
- `MONGO_URI`: Your MongoDB connection string from earlier
- `EMAIL_USER`: Your Gmail address
- `EMAIL_PASS`: Your Gmail app password (remove spaces: `xxxxxxxxxxxxxxxx`)

### 5. Verify `.gitignore`

Ensure `.env` is listed in `.gitignore`:

```bash
# Check if .gitignore exists
cat .gitignore

# If .env is not listed, add it
echo .env >> .gitignore
```

### 6. Start the Server

```bash
# Development mode (with nodemon)
npm run dev

# Production mode (if configured)
npm start
```

### 7. Verify Server is Running

You should see:
```
✅ Connected to MongoDB Atlas
🚀 Server is running on port 3000
```

Test the health check endpoint:
```bash
# Using curl
curl http://localhost:3000/

# Expected response:
# {"message":"FocusLock API is running"}
```

---

## Chrome Extension Setup

### 1. Load Extension in Developer Mode

1. **Open Chrome Extensions page**
   - Navigate to `chrome://extensions/`
   - Or Menu → More Tools → Extensions

2. **Enable Developer Mode**
   - Toggle "Developer mode" ON (top-right corner)

3. **Load unpacked extension**
   - Click "Load unpacked"
   - Navigate to your project root directory (`Zone-main`)
   - Select the folder and click "Open"

4. **Verify installation**
   - Extension should appear in the list
   - Name: "FocusLock"
   - Version: "1.0"
   - Enabled toggle should be ON

### 2. Pin Extension to Toolbar (Optional)

1. Click the puzzle icon in Chrome toolbar
2. Find "FocusLock"
3. Click the pin icon

### 3. Verify Extension Functionality

1. **Check background script**
   - On extension card, click "service worker"
   - Console should show: "Checking for blocked sites..."

2. **Open popup**
   - Click the extension icon
   - Popup should display the blocking interface

3. **Check content script**
   - Visit any website (e.g., google.com)
   - Open browser console (F12)
   - Should see: "✅ contentScript.js loaded"

### 4. Development Workflow

**Making Changes:**

1. Edit extension files
2. Return to `chrome://extensions/`
3. Click the reload icon (circular arrow) on the extension card
4. Test your changes

**Viewing Logs:**

- **Background script**: Click "service worker" on extension card
- **Content script**: Open DevTools (F12) on any webpage
- **Popup**: Right-click popup → "Inspect"

---

## Testing

### Manual Testing Flow

#### 1. Test Email Verification

1. Open extension popup
2. Enter a valid email address
3. Click "Verify"
4. Check email inbox for verification code
5. Enter code and submit
6. Verify success message appears

#### 2. Test Site Blocking

1. In verified popup, add a site (e.g., `youtube.com`)
2. Set a small duration (e.g., `1` minute)
3. Click "Block"
4. Navigate to `https://youtube.com`
5. Wait for ~1 minute
6. Verify blocking overlay appears

#### 3. Test Unblock Flow

1. On blocked page, click "Get the code to refresh the limits"
2. Check accountability partner email for code
3. Enter code and submit
4. Verify page reloads and is accessible

### API Testing with curl

```bash
# Test health check
curl http://localhost:3000/

# Test send verification code
curl -X POST http://localhost:3000/api/code \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com"}'

# Test block sites
curl -X POST http://localhost:3000/api/block \
  -H "Content-Type: application/json" \
  -d '{
    "uuid": "test-uuid-123",
    "email": "partner@example.com",
    "list": [{"url": "youtube.com", "duration": 30}]
  }'

# Test get blocked sites
curl -X POST http://localhost:3000/api/getBlockedSites \
  -H "Content-Type: application/json" \
  -d '{
    "uuid": "test-uuid-123",
    "domain": "youtube.com"
  }'
```

### Database Verification

```bash
# Using MongoDB Compass or Atlas UI
# Connect to your database
# Navigate to 'focuslock' database
# Check 'users' collection for test data
```

---

## Troubleshooting

### Backend Issues

#### Issue: "Connection failed" error

**Symptoms:**
```
Connection failed MongoServerError: ...
```

**Solutions:**
1. Verify `MONGO_URI` is correct in `.env`
2. Check MongoDB Atlas network access allows your IP
3. Ensure database user has correct permissions
4. Try connection string in MongoDB Compass first

---

#### Issue: "Email failed to send"

**Symptoms:**
```
Error sending email: Invalid login
```

**Solutions:**
1. Verify `EMAIL_USER` is correct Gmail address
2. Check `EMAIL_PASS` is the app password (not account password)
3. Ensure 2FA is enabled on Gmail account
4. Remove spaces from app password in `.env`
5. Try generating a new app password

---

#### Issue: Port 3000 already in use

**Symptoms:**
```
Error: listen EADDRINUSE: address already in use :::3000
```

**Solutions:**
```bash
# Find process using port 3000
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:3000 | xargs kill -9

# Or change PORT in .env to different value (e.g., 3001)
```

---

### Extension Issues

#### Issue: Extension not loading

**Symptoms:**
- Error message when loading unpacked extension

**Solutions:**
1. Verify you selected the root directory (`Zone-main`)
2. Check `manifest.json` is valid JSON (use linter)
3. Ensure all referenced files exist
4. Try reloading Chrome

---

#### Issue: "Service worker registration failed"

**Symptoms:**
- Extension loads but background script doesn't run

**Solutions:**
1. Check background.js for syntax errors
2. View service worker logs for error details
3. Reload extension
4. Restart Chrome

---

#### Issue: Sites not being blocked

**Symptoms:**
- Time limit exceeded but no overlay appears

**Solutions:**
1. Verify backend server is running on port 3000
2. Check browser console for fetch errors
3. Open background service worker console
4. Verify `blockedSites` array contains data
5. Check domain matching (use base domain without `www.`)

Example:
```javascript
// In background service worker console
console.log(blockedSites);
// Should show array with your blocked sites
```

---

#### Issue: UUID not persisting

**Symptoms:**
- Different UUID on each popup open

**Solutions:**
1. Check Chrome storage in DevTools:
   ```javascript
   chrome.storage.local.get(['uuid'], console.log)
   ```
2. Ensure popup.js UUID generation runs only once
3. Clear extension data and reload

---

### Network Issues

#### Issue: CORS errors

**Symptoms:**
```
Access to fetch at 'http://localhost:3000/api/...' has been blocked by CORS policy
```

**Solutions:**
1. Verify CORS is enabled in `server.js`:
   ```javascript
   app.use(cors());
   ```
2. Restart backend server
3. Check browser console for exact error

---

#### Issue: "Failed to fetch"

**Symptoms:**
- Network errors in console
- API requests failing

**Solutions:**
1. Verify backend server is running
2. Check URL is `http://localhost:3000` (not `127.0.0.1`)
3. Test API with curl to isolate issue
4. Check firewall settings

---

## Development Tips

### Hot Reload Setup

Backend auto-reloads with nodemon when files change.

For extension:
- Manual reload required after changes
- Use `chrome://extensions/` reload button

### Debugging

**Backend:**
```javascript
// Add console.logs in controllers
console.log('Request body:', req.body);
console.log('User found:', user);
```

**Extension:**
```javascript
// Background script
console.log('Current domain:', domain);
console.log('Blocked sites:', blockedSites);

// Content script
console.log('Overlay injected for:', domain);

// Popup
console.log('UUID:', uuid);
console.log('Form data:', { list, email });
```

### Database Inspection

Use MongoDB Compass or Atlas UI to view data in real-time:
- Connection string from `.env`
- Database: `test` (default) or specified in connection string
- Collection: `users`

---

## Next Steps

After setup is complete:

1. Review [README.md](README.md) for usage instructions
2. Read [API.md](API.md) for API details
3. Study [ARCHITECTURE.md](ARCHITECTURE.md) for system design
4. Start coding! 🚀

---

## Getting Help

- Check existing GitHub issues
- Open a new issue with:
  - Error messages
  - Steps to reproduce
  - Environment details (OS, Node version, etc.)
  - Screenshots if applicable

---

**Happy coding!** 🎉
