# FocusLock 🔒

A Chrome extension that helps you stay focused by blocking distracting websites using time-based limits and an accountability partner system.

## 🌟 Features

- **Time-Based Website Blocking**: Set time limits for distracting websites (e.g., allow 30 minutes of YouTube daily)
- **Accountability System**: Requires an accountability partner's email to unlock blocked sites early
- **Email Verification**: Secure verification code system sent to your accountability partner
- **Automatic Limit Tracking**: Decrements your daily allowance every 10 seconds while on blocked sites
- **Persistent Storage**: User data and blocking rules stored in MongoDB
- **UUID-Based Sessions**: Each browser instance has a unique identifier for personalized blocking

## 🛠️ Technology Stack

### Chrome Extension (Frontend)
- **Manifest V3**: Modern Chrome extension architecture
- **Vanilla JavaScript**: No framework dependencies for lightweight performance
- **Chrome APIs**: Storage, tabs, webNavigation, notifications, scripting

### Backend API
- **Node.js + Express**: RESTful API server
- **MongoDB + Mongoose**: Database for user data and blocked sites
- **Nodemailer**: Email verification system
- **CORS**: Cross-origin resource sharing enabled

## 📁 Project Structure

```
Zone-main/
├── backend/                    # Backend API server
│   ├── config/
│   │   └── db.js              # MongoDB connection configuration
│   ├── controllers/
│   │   ├── authController.js   # Email verification logic
│   │   └── blockController.js  # Site blocking and unblocking logic
│   ├── models/
│   │   └── User.js            # User schema (UUID, email, blocked sites)
│   ├── routes/
│   │   └── api.js             # API route definitions
│   ├── utils/
│   │   └── mailer.js          # Email sending utilities
│   ├── .env                    # Environment variables
│   ├── package.json
│   └── server.js              # Express server entry point
├── icons/                      # Extension icons
├── libs/                       # External libraries
├── background.js               # Background service worker
├── contentScript.js            # Content script for blocking overlay
├── popup.html                  # Extension popup UI
├── popup.js                    # Popup logic
└── manifest.json              # Chrome extension manifest

```

## 🚀 Quick Start

### Prerequisites

- **Node.js** (v14 or higher)
- **MongoDB Atlas** account or local MongoDB instance
- **Gmail** account for sending verification emails
- **Google Chrome** browser

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create `.env` file** in the `backend` directory:
   ```env
   PORT=3000
   MONGO_URI=your_mongodb_connection_string
   EMAIL_USER=your_gmail_address@gmail.com
   EMAIL_PASS=your_gmail_app_password
   ```

   > **Note**: For Gmail, you need to generate an [App Password](https://support.google.com/accounts/answer/185833) instead of using your regular password.

4. **Start the server**
   ```bash
   npm run dev
   ```

   The server will run on `http://localhost:3000`

### Chrome Extension Setup

1. **Open Chrome Extensions page**
   - Navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top-right corner)

2. **Load the extension**
   - Click "Load unpacked"
   - Select the `Zone-main` directory (the root project folder)

3. **Verify installation**
   - You should see "FocusLock" in your extensions list
   - Click the extension icon to open the popup

## 📖 How to Use

### Setting Up Website Blocks

1. **Open the extension popup** by clicking the FocusLock icon

2. **Add websites to block**
   - Enter the website URL (e.g., `youtube.com`)
   - Set the time limit in minutes
   - Click "+ Add More" to add multiple sites

3. **Set up accountability partner**
   - Enter your accountability partner's email
   - Click "Verify" to send a verification code
   - Enter the code they receive
   - Click "Submit Code"

4. **Activate blocking**
   - Click the "Block" button
   - Your blocking rules are now active!

### When You Hit Your Limit

1. The extension will display a blocking overlay when you exceed your time limit
2. Click "Get the code to refresh the limits"
3. A verification code will be sent to your accountability partner's email
4. Enter the code to refresh your limit (resets to the original duration)
5. The page will reload automatically

## 🔧 Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Backend server port | `3000` |
| `MONGO_URI` | MongoDB connection string | `mongodb+srv://user:pass@cluster.mongodb.net/focuslock` |
| `EMAIL_USER` | Gmail address for sending emails | `your-email@gmail.com` |
| `EMAIL_PASS` | Gmail app password | `abcd efgh ijkl mnop` |

## 📡 API Endpoints

See [API.md](API.md) for complete API documentation.

**Quick Reference:**
- `POST /api/code` - Send email verification code
- `POST /api/verify` - Verify email code
- `POST /api/block` - Set up site blocking
- `POST /api/getCode` - Get unblock verification code
- `POST /api/verifyCode` - Verify unblock code
- `POST /api/getBlockedSites` - Get user's blocked sites

## 🏗️ Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for detailed architecture diagrams and component interactions.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## ⚠️ Important Notes

- The backend server must be running on `localhost:3000` for the extension to work
- Blocked sites are checked every 10 seconds
- Time decrements every 10 seconds while on a blocked site
- Each browser instance gets a unique UUID stored in Chrome storage
- Verification codes are temporary and stored in server memory

## 🐛 Troubleshooting

**Extension not blocking sites?**
- Ensure the backend server is running on port 3000
- Check browser console for error messages
- Verify MongoDB connection is successful

**Email verification not working?**
- Confirm Gmail app password is correctly set in `.env`
- Check server logs for email sending errors
- Ensure the email address is valid

**Sites still accessible after time limit?**
- Refresh the page to trigger the blocking overlay
- Verify the site URL matches exactly (e.g., `youtube.com` not `www.youtube.com`)

## 📞 Support

For issues, questions, or suggestions, please open an issue on GitHub.

---

**Built with ❤️ for better productivity and focus**
