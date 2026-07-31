# 🪞 InstaMirror

> A privacy-first Progressive Web App (PWA) that helps you explore and manage your Instagram relationships using your Instagram Data Export — completely offline.

![Platform](https://img.shields.io/badge/Platform-Web-blue)
![PWA](https://img.shields.io/badge/PWA-Installable-success)
![Privacy](https://img.shields.io/badge/Privacy-100%25%20Local-brightgreen)
![License](https://img.shields.io/badge/License-MIT-orange)

---

## ✨ Overview

**InstaMirror** is a modern, privacy-focused web application that lets you analyze your Instagram relationship data directly from your exported Instagram files.

Unlike online tools, InstaMirror **never uploads your data**. Everything happens locally inside your browser, making it fast, secure, and completely private.

Simply export your Instagram data, upload the required HTML files, and instantly discover useful relationship insights.

---

## 🚀 Features

### 👥 Relationship Analysis

- View all Followers
- View all Following
- Find Mutual Followers
- Find Accounts That Don't Follow You Back
- Find Accounts You Don't Follow Back
- View Pending Follow Requests
- View Deleted Follow Requests
- View Recently Unfollowed Profiles

---

### 🔍 Powerful Search & Filtering

- Instant username search
- Sort by:
  - Newest First
  - Oldest First
  - A → Z
  - Z → A
- Filter using custom date range
- Checkbox selection
- Checked / Unchecked filters

---

### ⚡ Productivity

- Open Instagram profiles directly
- Auto Open profiles with Pause / Resume
- Live progress tracking
- Copy usernames
- Export filtered results
- Quick navigation between relationship categories

---

### 💾 Session Management

- Save Instagram analysis locally
- Restore previous sessions instantly
- Multiple saved sessions
- Delete or replace saved sessions
- Works completely offline

---

### 🌐 Progressive Web App

- Install on Desktop
- Install on Android
- Install on iPhone
- Offline support
- Fast loading
- Automatic updates

---

### 🎨 User Experience

- Modern glassmorphism interface
- Responsive design
- Mobile friendly
- Dark Mode
- Light Mode
- Smooth animations

---

## 📂 Supported Instagram Files

Required

- followers.html
- following.html

Optional

- pending_follow_requests.html
- recent_follow_requests.html
- recently_unfollowed_profiles.html

The application automatically enables additional features when optional files are uploaded.

---

## 🔒 Privacy First

Your privacy is the foundation of InstaMirror.

- ✅ No Instagram Login Required
- ✅ Everything Runs Locally in Your Browser
- ✅ We Never Collect or Store Your Data
- ✅ Your Instagram Data Never Leaves Your Device

No servers.

No APIs.

No tracking.

No analytics.

---

## 📱 Install as an App

InstaMirror is a Progressive Web App.

### Desktop

Open the website in Chrome or Edge and click **Install** in the address bar.

### Android

Chrome → Install App

### iPhone

Safari → Share → Add to Home Screen

---

## 🚀 Getting Started

### 1. Request Your Instagram Data

Instagram

Settings

↓

Accounts Center

↓

Your Information and Permissions

↓

Download Your Information

Choose

- HTML Format

---

### 2. Extract the Download

Locate:

```text
followers_and_following/

followers.html
following.html

pending_follow_requests.html
recent_follow_requests.html
recently_unfollowed_profiles.html
```

(The last three are optional.)

---

### 3. Open InstaMirror

Either

- Open locally

or

- Visit the deployed website

---

### 4. Upload Files

Upload

Followers

Following

Optionally upload

Pending Requests

Recent Requests

Recently Unfollowed

Click

Compare

That's it.

---

## 🛠 Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript
- FileReader API
- IndexedDB
- Service Workers
- Web App Manifest
- Progressive Web App
- Local Storage

---

## 📸 Screenshots

> Add updated screenshots here after deployment.

---

## 🌟 Why InstaMirror?

Unlike many Instagram analysis tools,

InstaMirror

- Never asks for your password.
- Never uploads your files.
- Never stores your data online.
- Works offline.
- Can be installed like a native app.
- Is completely free and open source.

---

## 🔮 Roadmap

Future ideas

- ZIP file upload
- Profile picture preview
- Notes for accounts
- Favorites
- CSV export
- Multiple export comparison
- Chrome Extension
- Desktop App
- Advanced relationship insights

---

## 🤝 Contributing

Contributions, ideas, bug reports, and feature requests are welcome.

Feel free to open an Issue or submit a Pull Request.

---

## 👨‍💻 Author

**Bhagya Shah**

GitHub: https://github.com/bhagyashah-dev

---

## ⭐ Support

If you found InstaMirror useful,

please consider giving the repository a ⭐ on GitHub.

It really helps the project grow.

---

## ⚠️ Compatibility

InstaMirror works by parsing Instagram's exported HTML files.

If Instagram changes the structure or naming of exported files in future releases, parsing logic may need to be updated.

If you encounter compatibility issues, please open an Issue.