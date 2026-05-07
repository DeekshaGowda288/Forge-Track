
# Forge-Track

Forge-Track is a premium AI-assisted attendance and mentor-student management platform designed for modern educational environments. Built with Antigravity and a sleek high-performance interface, it streamlines attendance tracking, session management, and resource distribution with speed, automation, and clarity.

## ✨ Features

### 👨‍🏫 Mentor Portal
- Intelligent dashboard with real-time attendance and session insights
- Dynamic attendance management with manual and bulk updates
- Student performance tracking with detailed historical analysis
- Material distribution for sessions and resources
- Smart data importer for efficient student record management

### 🎓 Student Portal
- Personalized dashboard with attendance stats and schedules
- Easy access to study materials and session resources
- Participation tracking and attendance history

### 🤖 AI-Assisted Development
- Built using Antigravity for faster full-stack development
- Streamlined automation for modern workflow efficiency

### 🎨 Design System
- Modern responsive UI
- Premium dashboard experience
- Optimized for usability and accessibility

## 🚀 Tech Stack
- Frontend: React, Vite
- Styling: Tailwind CSS
- Backend/Database: Supabase (PostgreSQL + Auth)
- Icons: Lucide React
- Routing: React Router

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v18+)
- npm or yarn
- Supabase account

### 1. Clone Repository
```bash
git clone https://github.com/DeekshaGowda288/Forge-Track.git
cd Forge-Track
````

### 2. Install Dependencies

```bash
cd frontend
npm install
```

### 3. Environment Configuration

Create `.env.local` in frontend:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Database Setup

Use Supabase SQL Editor:

* `schema.sql` → Database schema
* `seed.sql` → Optional test data

### 5. Run Project

```bash
npm run dev
```

## 📂 Project Structure

```bash
Forge-Track/
├── backend/            # Database and backend configs
├── docs/               # Documentation
└── frontend/           # Frontend application
    ├── src/
    │   ├── components/
    │   ├── lib/
    │   ├── pages/
    │   └── styles/
```

## 📜 License

This project is licensed under the MIT License.


