'use client';

import React from 'react';
import {
  DollarSign,
  Clock,
  FolderKanban,
  FileText,
  Users,
  TrendingUp,
  AlertCircle,
} from 'lucide-react';
import { StatCard } from '@/components/dashboard/StatCard';
import { RevenueChart } from '@/components/dashboard/RevenueChart';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useStore } from '@/store/useStore';
import {
  formatCurrency,
  formatDate,
  formatDuration,
  getStatusColor,
  getCurrentMonthItems,
  calculateGrowth,
} from '@/lib/utils';
import type { DashboardStats, RevenueData } from '@/types';

// Helper function for date calculations
function subMonths(date: Date, months: number): Date {
  const d = new Date(date);
  d.setMonth(d.getMonth() - months);
  return d;
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function endOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59);
}

function format(date: Date, formatStr: string): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  if (formatStr === 'MMM yyyy') {
    return `${months[date.getMonth()]} ${date.getFullYear()}`;
  }
  return date.toISOString();
}

export default function DashboardPage() {
  const [state, setState] = React.useState(useStore.getState());

  React.useEffect(() => {
    const unsub = useStore.subscribe(setState);
    return () => unsub();
  }, []);

  const {
    projects,
    invoices,
    timeEntries,
    clients,
    tasks,
  } = state;

  // Calculate dashboard statistics
  const stats: DashboardStats = React.useMemo(() => {
    const currentMonth = getCurrentMonthItems(timeEntries);
    const previousMonth = timeEntries.filter((entry) => {
      const entryDate = new Date(entry.createdAt);
      const lastMonth = subMonths(new Date(), 1);
      return (
        entryDate >= startOfMonth(lastMonth) &&
        entryDate <= endOfMonth(lastMonth)
      );
    });

    const totalRevenue = timeEntries.reduce((sum, entry) => sum + entry.amount, 0);
    const monthlyRevenue = currentMonth.reduce((sum, entry) => sum + entry.amount, 0);
    const previousMonthRevenue = previousMonth.reduce(
      (sum, entry) => sum + entry.amount,
      0
    );

    const totalHours = timeEntries.reduce((sum, entry) => sum + entry.duration, 0) / 60;
    const monthlyHours = currentMonth.reduce((sum, entry) => sum + entry.duration, 0) / 60;
    const previousMonthHours =
      previousMonth.reduce((sum, entry) => sum + entry.duration, 0) / 60;

    const activeProjects = projects.filter((p) => p.status === 'active').length;
    const completedProjects = projects.filter((p) => p.status === 'completed').length;

    const pendingInvoices = invoices.filter((i) => i.status === 'unpaid').length;
    const overdueInvoices = invoices.filter((i) => i.status === 'overdue').length;

    const revenueGrowth = calculateGrowth(monthlyRevenue, previousMonthRevenue);
    const hoursGrowth = calculateGrowth(monthlyHours, previousMonthHours);

    return {
      totalRevenue,
      monthlyRevenue,
      totalHours: Math.round(totalHours),
      monthlyHours: Math.round(monthlyHours),
      activeProjects,
      completedProjects,
      pendingInvoices,
      overdueInvoices,
      totalClients: clients.length,
      averageHourlyRate:
        totalHours > 0 ? Math.round(totalRevenue / totalHours) : 0,
      revenueGrowth,
      hoursGrowth,
    };
  }, [projects, invoices, timeEntries, clients]);

  // Generate revenue chart data
  const revenueData: RevenueData[] = React.useMemo(() => {
    const monthsMap = new Map<string, { revenue: number; hours: number; projects: Set<string> }>();

    timeEntries.forEach((entry) => {
      const month = format(new Date(entry.createdAt), 'MMM yyyy');
      const current = monthsMap.get(month) || { revenue: 0, hours: 0, projects: new Set() };

      current.revenue += entry.amount;
      current.hours += entry.duration / 60;
      current.projects.add(entry.projectId);

      monthsMap.set(month, current);
    });

    return Array.from(monthsMap.entries())
      .map(([month, data]) => ({
        month,
        revenue: Math.round(data.revenue),
        hours: Math.round(data.hours),
        projects: data.projects.size,
      }))
      .slice(-6);
  }, [timeEntries]);

  // Recent projects
  const recentProjects = projects
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  // Recent tasks
  const recentTasks = tasks
    .filter((t) => t.status !== 'completed')
    .sort((a, b) => {
      if (a.priority === b.priority) {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    })
    .slice(0, 5);

  // Upcoming invoices
  const upcomingInvoices = invoices
    .filter((i) => i.status === 'unpaid' || i.status === 'overdue')
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back! Here&apos;s your business overview.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Monthly Revenue"
          value={formatCurrency(stats.monthlyRevenue)}
          icon={DollarSign}
          trend={{
            value: stats.revenueGrowth,
            isPositive: stats.revenueGrowth >= 0,
          }}
        />
        <StatCard
          title="Hours This Month"
          value={stats.monthlyHours}
          icon={Clock}
          trend={{
            value: stats.hoursGrowth,
            isPositive: stats.hoursGrowth >= 0,
          }}
        />
        <StatCard
          title="Active Projects"
          value={stats.activeProjects}
          icon={FolderKanban}
          description={`${stats.completedProjects} completed`}
        />
        <StatCard
          title="Pending Invoices"
          value={stats.pendingInvoices}
          icon={FileText}
          description={
            stats.overdueInvoices > 0
              ? `${stats.overdueInvoices} overdue`
              : 'All on track'
          }
        />
      </div>

      {/* Revenue Chart */}
      <RevenueChart data={revenueData} />

      {/* Three Column Layout */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Recent Projects */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recent Projects</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentProjects.length === 0 ? (
              <p className="text-sm text-muted-foreground">No projects yet</p>
            ) : (
              recentProjects.map((project) => (
                <div
                  key={project.id}
                  className="flex items-center justify-between space-x-2"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{project.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {project.client?.name || 'No client'}
                    </p>
                  </div>
                  <Badge className={getStatusColor(project.status)}>
                    {project.status}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Upcoming Tasks */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Priority Tasks</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentTasks.length === 0 ? (
              <p className="text-sm text-muted-foreground">No pending tasks</p>
            ) : (
              recentTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between space-x-2"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{task.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {task.dueDate ? formatDate(task.dueDate) : 'No due date'}
                    </p>
                  </div>
                  <Badge className={getStatusColor(task.priority)}>
                    {task.priority}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Pending Invoices */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Upcoming Invoices</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingInvoices.length === 0 ? (
              <p className="text-sm text-muted-foreground">No pending invoices</p>
            ) : (
              upcomingInvoices.map((invoice) => (
                <div
                  key={invoice.id}
                  className="flex items-center justify-between space-x-2"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {invoice.invoiceNumber}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Due: {formatDate(invoice.dueDate)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">
                      {formatCurrency(invoice.total)}
                    </p>
                    <Badge className={getStatusColor(invoice.status)}>
                      {invoice.status}
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats Row */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <TrendingUp className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(stats.totalRevenue)}
            </div>
            <p className="text-xs text-muted-foreground">
              Across {projects.length} projects
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Hourly Rate</CardTitle>
            <DollarSign className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(stats.averageHourlyRate)}/hr
            </div>
            <p className="text-xs text-muted-foreground">
              Based on {stats.totalHours} hours tracked
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Clients</CardTitle>
            <Users className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalClients}</div>
            <p className="text-xs text-muted-foreground">
              {stats.activeProjects} active projects
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
