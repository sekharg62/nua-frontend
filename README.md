# NuaShare Frontend

A modern, beautiful file sharing frontend built with React, TypeScript, and Tailwind CSS.

## Features

- 🎨 **Modern UI** - Beautiful dark theme with gradient accents
- 📤 **Drag & Drop Upload** - Easy file upload with progress tracking
- 📁 **File Management** - View, download, and delete your files
- 🔗 **Easy Sharing** - Share with users or via links
- ⏰ **Expiring Links** - Set expiration for shared links
- 📊 **Activity Tracking** - View all your file activities
- 📱 **Responsive** - Works on all devices

## Tech Stack

- React 18
- TypeScript
- Tailwind CSS
- React Router
- Axios
- React Dropzone
- Lucide React Icons
- date-fns

## Getting Started

### Prerequisites

- Node.js 18+

### Installation

1. Navigate to the frontend directory:
   ```bash
   cd nua-frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` file (optional):
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

4. Start development server:
   ```bash
   npm run dev
   ```

### Production Build

```bash
npm run build
npm run preview
```

## Pages

- `/login` - User login
- `/register` - User registration
- `/dashboard` - File management dashboard
- `/shared` - Files shared with you
- `/activity` - Activity log
- `/shared/:shareLink` - Access shared file via link

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| VITE_API_URL | Backend API URL | http://localhost:5000/api |

## License

MIT
