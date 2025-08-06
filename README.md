# Finloc - Next.js Migration

This is the Next.js version of the Finloc application, migrated from React + TypeScript with Vite to Next.js 15 with App Router.

## Features

- **Next.js 15** with App Router
- **TypeScript** support
- **Tailwind CSS** for styling
- **Authentication system** with protected routes
- **Responsive design** with mobile support
- **Modern UI components**

## Project Structure

```
my-app/
├── app/
│   ├── (protected)/           # Protected routes requiring authentication
│   │   ├── layout.tsx         # Protected layout with sidebar
│   │   ├── page.tsx           # Dashboard
│   │   ├── staff-members/     # Staff management
│   │   ├── roles-permissions/ # Roles & permissions
│   │   ├── profile/           # User profile
│   │   └── notifications-settings/ # Notification settings
│   ├── auth/                  # Authentication pages
│   │   ├── login/            # Login page
│   │   ├── forgot-password/  # Forgot password
│   │   ├── otp-verification/ # OTP verification
│   │   └── reset-password/   # Reset password
│   ├── globals.css           # Global styles
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Home page (redirects)
├── components/               # Reusable components
│   ├── Layout/              # Main layout components
│   ├── Header/              # Header component
│   ├── Sidebar/             # Sidebar component
│   └── common/              # Common components
├── contexts/                # React contexts
│   └── AuthContext.tsx      # Authentication context
├── services/                # API services
│   └── auth.ts              # Authentication service
├── constants/               # Application constants
│   └── constants.ts         # Local storage keys, etc.
├── middleware.ts            # Next.js middleware for auth
└── tailwind.config.ts       # Tailwind configuration
```

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Authentication

The application includes a mock authentication system:

- **Login Credentials:**
  - Email: `admin@finloc.com`
  - Password: `Test105*`

- **Features:**
  - Protected routes with automatic redirects
  - Session management with localStorage
  - Password reset flow (mock implementation)

## Key Migration Changes

### 1. Routing
- **Before:** React Router with `BrowserRouter` and `Routes`
- **After:** Next.js App Router with file-based routing

### 2. Authentication
- **Before:** Route-level authentication checks
- **After:** Middleware-based authentication with protected layouts

### 3. Components
- **Before:** React Router `Link` and `useNavigate`
- **After:** Next.js `Link` and `useRouter`

### 4. Styling
- **Before:** Vite + Tailwind CSS
- **After:** Next.js + Tailwind CSS v4

### 5. Dependencies
- Removed: `react-router-dom`, `vite`, `@vitejs/plugin-react`
- Added: `next`, `@types/react-toastify`, `formik`, `yup`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Development Notes

- The application uses client-side authentication with localStorage
- All API calls are mocked for demonstration purposes
- The sidebar is collapsible and responsive
- Form validation is implemented with custom logic (removed Formik dependency)
- Toast notifications use simple alerts (removed react-toastify dependency)

## Next Steps

1. **API Integration:** Replace mock authentication with real API calls
2. **State Management:** Consider adding Zustand or Redux for complex state
3. **Error Handling:** Implement proper error boundaries and error pages
4. **Testing:** Add unit and integration tests
5. **Performance:** Implement proper loading states and optimizations
6. **Accessibility:** Add ARIA labels and keyboard navigation
7. **Internationalization:** Add i18n support if needed

## Contributing

1. Follow the existing code structure
2. Use TypeScript for all new components
3. Follow the established naming conventions
4. Test your changes thoroughly

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
