# FreelancePro - Complete Freelancer Dashboard

A comprehensive, modern freelancer management dashboard built with Next.js 14, TypeScript, and TailwindCSS. Track projects, manage clients, log time, create invoices, and monitor your business performance all in one place.

## ✨ Features

### 📊 **Dashboard**
- Real-time statistics (revenue, hours, projects, invoices)
- Revenue and hours trend charts
- Recent projects, tasks, and invoices at a glance
- Growth metrics and insights

### 💼 **Project Management**
- Create and manage unlimited projects
- Track project status (Active, Completed, On Hold, Cancelled)
- Set budgets, hourly rates, and deadlines
- Link projects to clients
- Color coding and tags for organization
- Track total hours and earnings per project

### ✅ **Task Management**
- Kanban board view with 4 columns (To Do, In Progress, Review, Completed)
- Priority levels (Low, Medium, High, Urgent)
- Task assignment to projects
- Due dates and time estimates
- Drag-and-drop functionality (ready for implementation)

### ⏱️ **Time Tracking**
- Built-in timer with start/stop functionality
- Automatic time calculation
- Link time entries to projects and tasks
- Billable hours tracking
- Detailed time entry logs with descriptions
- Real-time earnings calculation based on hourly rates

### 👥 **Client Management**
- Complete client profiles with contact information
- Company details and notes
- Track projects per client
- Calculate total revenue per client
- Quick contact actions (email, phone)

### 💰 **Invoicing** (Structure Ready)
- Invoice generation system
- Track payment status (Paid, Unpaid, Overdue, Draft)
- Link invoices to projects and clients
- Payment tracking with multiple methods
- Tax calculations

### 📈 **Reports & Analytics**
- Revenue trends over time
- Hours worked analysis
- Project profitability insights
- Client revenue breakdown
- Average hourly rate calculations

### 💸 **Expense Tracking** (Structure Ready)
- Record business expenses
- Categorize expenses
- Link expenses to projects
- Track deductible expenses
- Receipt management

### 🎯 **Goal Setting** (Structure Ready)
- Set monthly, quarterly, or yearly goals
- Track revenue, hours, projects, or client goals
- Progress monitoring
- Visual progress indicators

### 🎨 **UI/UX Features**
- Modern, clean interface
- Dark mode support
- Fully responsive design (mobile, tablet, desktop)
- Smooth animations and transitions
- Intuitive navigation with sidebar
- Search functionality
- Status badges and color coding

## 🚀 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **State Management**: Zustand with persistence
- **Charts**: Recharts
- **Icons**: Lucide React
- **Date Handling**: date-fns
- **Form Validation**: React Hook Form + Zod

## 📦 Installation

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

### Setup Steps

1. **Navigate to the project directory**:
```bash
cd Taskivo
```

2. **Install dependencies**:
```bash
npm install
```

3. **Run the development server**:
```bash
npm run dev
```

4. **Open your browser**:
Navigate to [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
Taskivo/
├── app/                      # Next.js app directory
│   ├── layout.tsx           # Root layout with sidebar
│   ├── page.tsx             # Dashboard homepage
│   ├── projects/            # Projects page
│   ├── tasks/               # Tasks page
│   ├── time/                # Time tracking page
│   ├── clients/             # Clients page
│   ├── invoices/            # Invoices page (to be implemented)
│   ├── expenses/            # Expenses page (to be implemented)
│   ├── goals/               # Goals page (to be implemented)
│   ├── reports/             # Reports page (to be implemented)
│   └── globals.css          # Global styles
├── components/
│   ├── ui/                  # Reusable UI components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   ├── label.tsx
│   │   └── badge.tsx
│   ├── dashboard/           # Dashboard-specific components
│   │   ├── StatCard.tsx
│   │   └── RevenueChart.tsx
│   └── layout/              # Layout components
│       ├── Sidebar.tsx
│       └── Header.tsx
├── store/
│   └── useStore.ts          # Zustand global state
├── types/
│   └── index.ts             # TypeScript type definitions
├── lib/
│   └── utils.ts             # Utility functions
└── package.json             # Dependencies

```

## 🎯 Usage Guide

### Getting Started

1. **Add Your First Client**:
   - Navigate to "Clients" in the sidebar
   - Click "New Client"
   - Fill in client details
   - Save

2. **Create a Project**:
   - Go to "Projects"
   - Click "New Project"
   - Select a client, set budget and hourly rate
   - Add project details and save

3. **Track Your Time**:
   - Visit "Time Tracking"
   - Select a project
   - Optionally select a task
   - Add description
   - Click "Start Timer"
   - Work on your project
   - Click "Stop Timer" when done

4. **Manage Tasks**:
   - Go to "Tasks"
   - Create tasks linked to projects
   - Drag tasks between columns (To Do → In Progress → Review → Completed)
   - Set priorities and due dates

### Key Features

#### Dashboard Stats
- **Monthly Revenue**: Current month's earnings with growth percentage
- **Hours This Month**: Total hours tracked this month
- **Active Projects**: Number of ongoing projects
- **Pending Invoices**: Invoices awaiting payment

#### Time Tracking
- Start/stop timer for accurate time logging
- Automatic calculation of earnings based on hourly rates
- View all time entries with project and task details
- Filter and search time logs

#### Project Management
- Color-code projects for visual organization
- Track progress with status updates
- Monitor budget vs. actual earnings
- View project-specific time entries and tasks

## 🔒 Data Persistence

All data is stored locally in your browser using Zustand's persistence middleware. This means:
- ✅ Your data persists across browser sessions
- ✅ No internet connection required
- ✅ Complete privacy - data stays on your device
- ⚠️ Clearing browser data will delete your information
- ⚠️ Data is not synced across devices

### Future Backend Integration

The app is structured to easily integrate with a backend:
- Replace Zustand actions with API calls
- Add authentication (NextAuth.js)
- Connect to PostgreSQL/MongoDB
- Implement real-time sync
- Add cloud backup

## 🎨 Customization

### Change Theme Colors

Edit `/app/globals.css` to customize the color scheme:

```css
:root {
  --primary: 221.2 83.2% 53.3%;  /* Blue */
  --secondary: 210 40% 96.1%;
  /* ... more variables */
}
```

### Add New Features

The modular structure makes it easy to add features:
1. Add new types in `/types/index.ts`
2. Add store actions in `/store/useStore.ts`
3. Create page in `/app/[feature]/page.tsx`
4. Add navigation link in `/components/layout/Sidebar.tsx`

## 📊 Planned Features

- [ ] Invoice PDF generation
- [ ] Email invoice sending
- [ ] Recurring invoices
- [ ] Expense receipts upload
- [ ] Advanced filtering and search
- [ ] Export data (CSV, PDF)
- [ ] Calendar view for deadlines
- [ ] Client portal access
- [ ] Multi-currency support
- [ ] Tax calculations and reporting
- [ ] Integration with payment processors (Stripe, PayPal)
- [ ] Mobile app (React Native)
- [ ] Backend API with authentication
- [ ] Cloud sync across devices

## 🛠️ Development

### Build for Production

```bash
npm run build
npm start
```

### Lint Code

```bash
npm run lint
```

### Add New Dependencies

```bash
npm install [package-name]
```

## 🐛 Known Issues

1. Drag-and-drop for tasks not yet implemented (UI ready)
2. Invoice generation needs implementation
3. Advanced filtering needs enhancement
4. Mobile menu toggle needs implementation

## 📝 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests
- Improve documentation

## 💬 Support

For questions or issues:
- Create an issue on GitHub
- Check existing documentation
- Review the code comments

## 🙏 Acknowledgments

Built with modern web technologies:
- Next.js team for the amazing framework
- Vercel for deployment platform
- TailwindCSS for utility-first CSS
- Recharts for beautiful charts
- The open-source community

---

**Happy Freelancing! 🚀**

Built with ❤️ for freelancers by freelancer
