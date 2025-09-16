# Buyer Lead Intake - Real Estate CRM

A comprehensive lead management system for real estate professionals to capture, manage, and track buyer leads efficiently.

![Next.js](https://img.shields.io/badge/Next.js-14-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![SQLite](https://img.shields.io/badge/Database-SQLite-green)
![Tailwind CSS](https://img.shields.io/badge/UI-Tailwind_CSS-cyan)

## 🚀 Features

### Core Functionality
- **Lead Management**: Create, view, edit, and delete buyer leads with comprehensive validation
- **Advanced Search & Filtering**: Real-time search with debouncing, URL-synced filters, and server-side pagination
- **History Tracking**: Complete audit trail of all changes with detailed diff tracking
- **CSV Import/Export**: Bulk import leads from CSV with validation and export filtered results

### User Experience
- **Responsive Design**: Mobile-first design that works across all devices
- **Real-time Validation**: Client and server-side validation using Zod schemas
- **Accessible UI**: WCAG compliant with proper ARIA labels and keyboard navigation
- **Error Handling**: Comprehensive error boundaries and user-friendly error messages

### Security & Performance
- **Ownership Model**: Users can only edit their own leads (admins can edit all)
- **Rate Limiting**: Protection against abuse with configurable limits
- **Optimistic Updates**: Smooth user experience with optimistic UI updates
- **Concurrency Control**: Prevents data loss from concurrent edits

## 🛠️ Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Database**: SQLite with Drizzle ORM
- **Styling**: Tailwind CSS with custom component system
- **Validation**: Zod schemas for type-safe validation
- **Forms**: React Hook Form with validation resolvers
- **Testing**: Jest with comprehensive validation tests

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes for CRUD operations
│   ├── buyers/            # Buyer management pages
│   └── globals.css        # Global styles
├── components/            # Reusable UI components
│   ├── ui/               # Base UI components
│   └── ...               # Feature-specific components
├── contexts/             # React contexts (Auth)
├── lib/
│   ├── db/               # Database schema and connection
│   ├── services/         # Business logic services
│   ├── validations/      # Zod validation schemas
│   └── utils.ts          # Utility functions
└── __tests__/            # Test files
```

## 🚀 Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd buyer-lead-intake
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up the database**
   ```bash
   npm run db:push
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open the application**
   Visit [http://localhost:3000](http://localhost:3000)

## 📊 Data Model

### Buyers Table
- **Basic Info**: Full name, email, phone, city
- **Property Requirements**: Type, BHK, purpose, budget range, timeline
- **Lead Tracking**: Source, status, notes, tags
- **Metadata**: Owner, timestamps

### Buyer History Table
- Tracks all changes with field-level diffs
- Stores who made changes and when
- Enables complete audit trail

## 🔐 Authentication

The demo uses a simple user selection system with three pre-configured accounts:
- **Alice Johnson** (Regular User): Can manage her own leads
- **Bob Smith** (Regular User): Can manage his own leads  
- **Admin User** (Administrator): Can view and manage all leads

## 📝 API Endpoints

- `GET /api/buyers` - List buyers with filtering and pagination
- `POST /api/buyers` - Create a new buyer
- `GET /api/buyers/[id]` - Get buyer details with history
- `PUT /api/buyers/[id]` - Update buyer with concurrency control
- `DELETE /api/buyers/[id]` - Delete buyer (owner/admin only)
- `POST /api/buyers/import` - Import buyers from CSV
- `GET /api/buyers/export` - Export filtered buyers to CSV
- `GET /api/buyers/template` - Download CSV template

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## 🛡️ Validation Rules

### Required Fields
- Full name (2-80 characters)
- Phone (10-15 digits)
- City, property type, purpose, timeline, source

### Conditional Fields
- BHK required for Apartments and Villas
- Budget max must be ≥ budget min

### Limits
- Notes: max 1000 characters
- CSV import: max 200 rows
- Tags: max 10 per lead

## 🚀 Deployment

### Using Vercel (Recommended)

1. Push to GitHub
2. Connect to Vercel
3. Deploy automatically

### Manual Deployment

```bash
npm run build
npm start
```

## 🎯 Key Features Implemented

### ✅ Requirements Checklist

- **✅ CRUD Operations**: Full create, read, update, delete functionality
- **✅ Advanced Filtering**: City, property type, status, timeline filters
- **✅ Real-time Search**: Debounced search across name, phone, email
- **✅ Server-side Pagination**: 10 items per page with URL sync
- **✅ CSV Import**: Bulk import with validation and error reporting
- **✅ CSV Export**: Export filtered results with proper formatting
- **✅ History Tracking**: Complete audit trail of all changes
- **✅ User Authentication**: Demo authentication with role-based access
- **✅ Ownership Model**: Users edit own leads, admins edit all
- **✅ Rate Limiting**: 10 requests per minute protection
- **✅ Data Validation**: Client and server-side validation with Zod
- **✅ Responsive Design**: Mobile-first responsive layout
- **✅ Error Handling**: Error boundaries and user-friendly messages
- **✅ Accessibility**: ARIA labels, keyboard navigation, form validation
- **✅ Unit Tests**: Comprehensive validation testing
- **✅ TypeScript**: Full type safety throughout

### 🎨 Nice-to-have Features

- **✅ Tag Management**: Tag input with autocomplete-style interface
- **✅ Status Quick Actions**: Easy status updates
- **✅ Optimistic Updates**: Smooth UI updates with rollback
- **✅ Concurrency Control**: Prevents data conflicts
- **✅ Export with Filters**: Export exactly what you see

## 📱 Screenshots

The application features a modern, clean interface with:
- Dashboard with key metrics
- Advanced search and filtering
- Detailed buyer profiles
- CSV import/export wizards
- Mobile-responsive design

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if needed
5. Submit a pull request

## 📄 License

This project is open source and available under the MIT License.

## 🆘 Support

For questions or support, please open an issue in the GitHub repository.

---

**Built with ❤️ using Next.js, TypeScript, and modern web technologies**
