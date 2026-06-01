# Modern Notes App (React Native)

A beautifully designed, cross-platform Notes Application built with React Native (Expo) and Zustand for state management. 

## Features
- Create, edit, and delete notes
- Pin important notes to the top
- Search notes in real-time
- Dark and Light mode toggle
- Data persistence using SQLite (`expo-sqlite`)
- Modern, clean, responsive UI
- Smooth screen transitions via Expo Router

## Tech Stack
- **Framework**: React Native / Expo Router
- **State Management**: Zustand
- **Local Storage**: Expo SQLite
- **Icons**: Lucide React Native

## Setup Instructions

### Prerequisites
- Node.js installed on your machine
- Expo Go app on your physical device (optional, for testing)

### Getting Started

1. Navigate to the project directory:
   ```bash
   cd modern_notes_app
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

4. To view the app:
   - **Web**: Press `w` in the terminal to open in your browser
   - **Android/iOS**: Scan the QR code using the Expo Go app on your phone, or press `a`/`i` to launch on an emulator/simulator.

## Project Structure
- `/app`: Expo Router screens (Home, Note Editor, and Root Layout).
- `/src/store`: Zustand store for state management.
- `/src/models`: TypeScript interfaces for the Note object.
- `/src/db`: SQLite database initialization and access.
- `/src/theme`: Theme configuration for dark/light modes.
