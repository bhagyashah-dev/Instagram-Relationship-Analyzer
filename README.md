# 📊 Instagram Relationship Analyzer

> A privacy-friendly web application that analyzes your Instagram followers and following list locally in your browser to help you better manage your connections.

---

## 📑 Table of Contents

- [🌟 Inspiration](#-inspiration)
- [✨ Features](#-features)
- [🔒 Privacy First](#-privacy-first)
- [🛠️ Tech Stack](#️-tech-stack)
- [🚀 Auto Open Profiles](#-auto-open-profiles)
- [🚀 Getting Started](#-getting-started)
- [📸 Screenshots](#-screenshots)
- [💡 Why I Built This](#-why-i-built-this)
- [📈 Future Improvements](#-future-improvements)
- [👨‍💻 Author](#-author)
- [⭐ Support](#-support)

---

## 🌟 Inspiration

The idea for this project came from a problem I personally faced.

Over time, my Instagram account had accumulated **thousands of followers and following**, making it difficult to manage my connections. I wanted to remove unnecessary accounts and organize my following list, but I realized Instagram doesn't provide features to easily answer questions like:

* Who doesn't follow me back?
* Whom am I not following back?
* Who are my mutual followers?
* Which accounts did I follow recently?
* How can I quickly visit or filter these profiles?

Since Instagram doesn't offer these filtering and comparison tools, I decided to build one myself.

The result is **Instagram Relationship Analyzer**, a lightweight web application that processes your exported Instagram data entirely within your browser—no servers, no login, and no data uploads.

---

## ✨ Features

### 📊 Relationship Analysis

* 📂 Upload Instagram's exported `followers.html` and `following.html` files
* 🔄 Compare followers and following lists instantly
* ❌ Find people who don't follow you back
* 🔁 Find people you aren't following back
* 🤝 View mutual followers
* 👥 Browse all followers
* ➡️ Browse all following

### 🔍 Search & Filtering

* 🔍 Search usernames instantly
* 📅 Sort accounts by newest or oldest follow date
* 🗓️ Filter results using a custom date range
* ✅ Mark accounts using checkboxes
* 🎯 Filter checked and unchecked accounts

### ⚡ Productivity

* 🚀 Automatically open filtered Instagram profiles with pause/resume functionality
* 📊 Live progress tracking while opening profiles
* 📋 Copy filtered usernames with one click
* 📄 Export filtered results as an HTML file
* 🔗 Open Instagram profiles directly from the application

### 🎨 User Experience

* 🌙 Dark Mode support
* 📱 Responsive interface

---

## 🔒 Privacy First

Your privacy is a priority.

This application works **completely offline** inside your browser.

* ✅ No Instagram login required
* ✅ No APIs used
* ✅ No information is uploaded anywhere
* ✅ Your exported files never leave your computer

Everything is processed locally using JavaScript.

---

## 🛠️ Tech Stack

* HTML5
* CSS3
* Vanilla JavaScript
* FileReader API
* DOM Manipulation

---

## 🚀 Auto Open Profiles

The application includes an **Auto Open Profiles** feature that automatically opens filtered Instagram profile links one by one with a configurable delay. This is useful when reviewing or cleaning up a large number of accounts.

### ⚠️ Browser Permission Required

Modern browsers block automatic pop-ups by default.

The first time you use this feature, your browser may display a **"Pop-ups blocked"** notification.

Simply:

1. Click the **Pop-ups blocked** icon in your browser's address bar.
2. Select **Always allow pop-ups and redirects** for this application.
3. Click **Done** and start the Auto Open feature again.

Once permission is granted, the application will automatically open Instagram profiles one at a time while displaying the current progress.

> **Note:** This permission only needs to be granted once for the application in your browser.

---

## 🚀 Getting Started

### 1. Request your Instagram Data

From Instagram:

**Settings → Accounts Center → Your Information and Permissions → Download Your Information**

Download your account data in **HTML format**.

---

### 2. Locate the Required Files

After extracting the downloaded archive, locate:

```text
followers_and_following/
├── followers_1.html
└── following.html
```

---

### 3. Open the Application

Simply open `index.html` in your browser.

No installation or server setup is required.

---

### 4. Upload the Files

* Upload your **followers** HTML file.
* Upload your **following** HTML file.
* Click **Compare**.

The application will automatically analyze your data and display the results.

---

## 📸 Screenshots

<p align="center">
  <img src="assets/instaTool (1).png" width="48%" alt="Dashboard"/>
  <img src="assets/instaTool (2).png" width="48%" alt="Relationship Analysis"/>
</p>

<p align="center">
  <img src="assets/instaTool (3).png" width="48%" alt="Filtering & Search"/>
  <img src="assets/instaTool (4).png" width="48%" alt="Auto Open Profiles"/>
</p>

---

## 💡 Why I Built This

This project started as a small personal utility to solve a problem I encountered while managing my own Instagram account.

Rather than manually checking thousands of accounts, I wanted a faster and more organized way to understand my follower relationships. Building this tool also gave me an opportunity to practice JavaScript, file handling, DOM manipulation, and data processing while creating something genuinely useful.

---

## 📈 Future Improvements

* 📊 Analytics Dashboard
* 📷 Profile Picture Preview
* ⭐ Favorite Accounts
* 📁 CSV Export
* 📱 Improved Mobile Experience
* 📈 Visual Relationship Statistics
* 🔔 Duplicate Account Detection

---

## 👨‍💻 Author

**Bhagya Shah**

---

## ⭐ Support

If you found this project useful, consider giving it a ⭐ on GitHub.

Feedback, suggestions, and contributions are always welcome!

---

## ⚠️ Compatibility Notice

This project was developed and tested using Instagram's data export format available on **27 January 2026**.

The application works by parsing the HTML structure of Instagram's exported `followers.html` and `following.html` files. If Instagram changes the structure, file names, or format of these exported files in the future, some features of this application may stop working or require updates.

If you encounter parsing issues with newer Instagram exports, feel free to open an issue or submit a pull request to help keep the project compatible with future changes.
