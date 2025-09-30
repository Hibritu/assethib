# Material Rental System - Frontend

A modern Next.js web application for the Material Rental System, built with TypeScript, Tailwind CSS, and integrated with the existing Node.js backend.

## 🚀 Features

- **Modern UI/UX**: Built with Next.js 14, TypeScript, and Tailwind CSS
- **Authentication**: JWT-based authentication with secure cookie storage
- **Material Management**: Browse, search, and manage materials with QR code integration
- **Rental System**: Complete rental workflow from request to return
- **Admin Dashboard**: Comprehensive admin interface for system management
- **Real-time Chat**: Communication system between users and admins
- **Responsive Design**: Mobile-first design that works on all devices
- **QR Code Support**: Generate and scan QR codes for materials
- **File Upload**: Image upload for materials
- **State Management**: Zustand for efficient state management
- **Form Handling**: React Hook Form with validation
- **Notifications**: Toast notifications for user feedback

## 🛠️ Technology Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand with persistence
- **Forms**: React Hook Form
- **HTTP Client**: Axios
- **Icons**: Lucide React & Heroicons
- **Notifications**: React Hot Toast
- **QR Codes**: qrcode & html5-qrcode
- **Date Handling**: date-fns
- **Animations**: Framer Motion

## 📁 Project Structure

```
frontend/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── auth/              # Authentication pages
│   │   ├── dashboard/         # Main dashboard
│   │   ├── materials/         # Material management
│   │   ├── rentals/          # Rental management
│   │   ├── admin/            # Admin dashboard
│   │   └── layout.tsx        # Root layout
│   ├── components/           # Reusable UI components
│   │   ├── ui/              # Base UI components
│   │   ├── forms/           # Form components
│   │   └── layout/          # Layout components
│   ├── lib/                 # Utility libraries
│   │   ├── api.ts          # API service layer
│   │   └── utils.ts        # Utility functions
│   ├── store/              # Zustand stores
│   │   ├── authStore.ts    # Authentication state
│   │   └── materialStore.ts # Material state
│   ├── types/              # TypeScript type definitions
│   │   └── index.ts        # Main types
│   ├── hooks/              # Custom React hooks
│   └── globals.css         # Global styles
├── public/                 # Static assets
├── package.json           # Dependencies
├── tailwind.config.js     # Tailwind configuration
├── tsconfig.json         # TypeScript configuration
└── next.config.js        # Next.js configuration
```

## 🚦 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Running backend server (Material Rental System API)

### Installation

1. **Clone and navigate to the frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Configure environment variables**:
   ```bash
   cp .env.local.example .env.local
   ```
   
   Update `.env.local` with your configuration:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5007/api
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   NEXT_PUBLIC_APP_NAME="Material Rental System"
   ```

4. **Start the development server**:
   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API URL | `http://localhost:5007/api` |
| `NEXT_PUBLIC_APP_URL` | Frontend app URL | `http://localhost:3000` |
| `NEXT_PUBLIC_APP_NAME` | Application name | `Material Rental System` |

### Backend Integration

The frontend is configured to work with the existing Node.js backend:

- **API Base URL**: `http://localhost:5007/api`
- **Authentication**: JWT tokens stored in secure cookies
- **File Uploads**: Integrated with backend upload endpoints
- **Real-time Features**: WebSocket support for chat functionality

## 📱 Pages & Features

### Authentication
- **Login**: `/auth/login` - User authentication
- **Register**: `/auth/register` - New user registration
- **OTP Verification**: `/auth/verify` - Email verification
- **Forgot Password**: `/auth/forgot-password` - Password reset

### Main Application
- **Dashboard**: `/dashboard` - Main user dashboard
- **Materials**: `/materials` - Browse and search materials
- **Material Details**: `/materials/[id]` - Individual material view
- **Rentals**: `/rentals` - User rental history and management
- **Profile**: `/profile` - User profile management

### Admin Features
- **Admin Dashboard**: `/admin` - System overview
- **User Management**: `/admin/users` - Manage users
- **Material Management**: `/admin/materials` - Manage materials
- **Rental Management**: `/admin/rentals` - Approve/manage rentals

## 🎨 UI Components

### Base Components
- **Button**: Customizable button component
- **Input**: Form input with validation
- **Modal**: Reusable modal component
- **Card**: Content card component
- **Loading**: Loading states and spinners

### Feature Components
- **MaterialCard**: Display material information
- **RentalCard**: Display rental information
- **QRScanner**: QR code scanning component
- **QRGenerator**: QR code generation component
- **FileUpload**: File upload component

## 🔐 Authentication Flow

1. **Login/Register**: User provides credentials
2. **JWT Token**: Backend returns JWT token
3. **Secure Storage**: Token stored in secure HTTP-only cookies
4. **Auto-refresh**: Token automatically included in API requests
5. **Route Protection**: Protected routes check authentication status

## 📊 State Management

### Auth Store (`useAuthStore`)
- User authentication state
- Login/logout functionality
- User profile information
- Authentication status

### Material Store (`useMaterialStore`)
- Material list and search
- Material CRUD operations
- QR code data

### Rental Store (`useRentalStore`)
- Rental history
- Rental requests
- Status updates

## 🚀 Deployment

### Build for Production

```bash
npm run build
npm start
```

### Environment Setup

For production deployment, ensure:

1. **Environment Variables**: Set production API URLs
2. **SSL/HTTPS**: Enable HTTPS for secure cookie handling
3. **CORS**: Configure backend CORS for production domain
4. **Performance**: Enable Next.js optimizations

### Deployment Platforms

- **Vercel**: Recommended for Next.js applications
- **Netlify**: Alternative deployment platform
- **Docker**: Containerized deployment
- **Traditional Hosting**: Build and serve static files

## 🧪 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking

### Code Style

- **ESLint**: Code linting and formatting
- **Prettier**: Code formatting
- **TypeScript**: Type safety
- **Tailwind CSS**: Utility-first styling

## 🔗 API Integration

The frontend integrates with the existing backend API:

### Authentication Endpoints
- `POST /auth/login` - User login
- `POST /auth/register` - User registration
- `POST /auth/verify-otp` - OTP verification
- `POST /auth/forgot-password` - Password reset

### Material Endpoints
- `GET /materials` - List materials
- `POST /materials` - Create material
- `PUT /materials/:id` - Update material
- `DELETE /materials/:id` - Delete material

### Rental Endpoints
- `GET /rentals` - List rentals
- `POST /rentals` - Create rental request
- `PUT /rentals/:id` - Update rental status

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Check the backend API documentation
- Review the component documentation
- Check the issue tracker
- Contact the development team

---

**Material Rental System Frontend** - A modern web interface for efficient equipment management.
