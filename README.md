# LangoAI - AI-Powered English Learning Platform

**LangoAI** is a modern, AI-enhanced web application designed to provide a personalized and engaging English learning experience for professionals in various fields.  
It combines a dynamic, admin-controlled game system, adaptive learning paths, and a robust content management system to deliver a cutting-edge educational tool.

---

## 🎯 Project Goal

The primary goal of **LangoAI** is to help users improve their professional English skills in a way that is tailored to their specific career.  
By focusing on vocabulary and contexts relevant to fields like medicine, engineering, and business, the platform aims to be more effective and engaging than generic language-learning apps.

---

## ✨ Key Features

- **Personalized Learning Paths**: After an initial placement test, the app creates a customized learning plan for each user, starting them at the appropriate level (e.g., A0.1, A0.2).
- **Profession-Specific Content**: The curriculum is designed around specific professions, ensuring that learners acquire vocabulary and skills relevant to their work.
- **Interactive Lessons**: Each lesson is a rich learning experience, including:
  - **Core Content**: Professionally tailored educational text.
  - **AI Summary**: A concise, AI-generated summary of the key points.
  - **Grammar Focus**: Focused sections on new grammar rules found in the text.
  - **Text-to-Speech (TTS)**: An AI-generated audio version of the lesson to improve listening skills.
  - **Quizzes**: A mandatory quiz at the end of each lesson to test comprehension and unlock the next lesson.
- **Dynamic Game System**: A "Practice Zone" with a variety of admin-curated games tied to lesson content, including:
  - Vocabulary Flashcards (with images, translations, and AI-generated audio).
  - Grammar Builder (reconstruct sentences by dragging and dropping shuffled words).
  - Spelling Challenge (type the correct English word for a given translation).
  - Listening MCQ (listen to an English sentence and choose the correct Arabic translation).
- **Gamified Experience**:
  - XP, Coins, and Streaks for completing lessons and challenges.
  - Global Leaderboard to rank users by XP.
  - Daily & Weekly Challenges with extra rewards.
- **User Profiles**: Stats, progress tracking, and purchased items in one place.
- **Comprehensive Admin Panel**:
  - Curriculum Management (specialties, units, and lessons).
  - Game Management (add/edit games for each lesson).
  - Economy Control (coins, rewards, and shop items).

---

## 🛠️ Technology Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Generative AI**: [Genkit](https://firebase.google.com/docs/genkit) (Google Gemini)
- **Backend & Database**: [Firebase](https://firebase.google.com/)
  - Authentication (Firebase Auth)
  - Firestore (real-time data)
  - Storage (user assets & AI audio)
  - Security (Firestore Rules)
- **UI Components**: [ShadCN UI](https://ui.shadcn.com/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Hosting**: Firebase Hosting

---

## 🚀 Getting Started

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v20+ recommended)  
- Active [Firebase Project](https://console.firebase.google.com/)

### 2. Environment Variables
Create a `.env` file in the project root:

```bash
# Firebase Public Config
NEXT_PUBLIC_FIREBASE_API_KEY=YOUR_KEY
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=

# Gemini API Keys (comma-separated, no spaces)
GEMINI_API_KEYS=KEY_1,KEY_2,KEY_3
