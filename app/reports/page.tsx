'use client';

import React from 'react';
import { TrendingUp, Download, Calendar } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useStore } from '@/store/useStore';
import { RevenueChart } from '@/components/dashboard/RevenueChart';
import {
  formatCurrency,
  getCurrentMonthItems,
} from '@/lib/utils';
import type { RevenueData } from '@/types';

export default function ReportsPage() {
  const [state, setState] = React.useState(useStore.getState());

  React.useEffect(() => {
    const unsub = useStore.subscribe(setState);
    return () => unsub();
  }, []);

  const { timeEntries, projects, clients, invoices, expenses } = state;
  const [dateRange, setDateRange] = React.useState('all');

  // Filter data by date range
  const filterByRange = <T extends { createdAt: Date }>(items: T[]): T[] => {
    if (dateRange === 'all') return items;

    const now = new Date();
    let startDate = new Date();

    switch (dateRange) {
      case '30days':
        startDate.setDate(now.getDate() - 30);
        break;
      case '90days':
        startDate.setDate(now.getDate() - 90);
        break;
      case 'year':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
    }

    return items.filter(item => new Date(item.createdAt) >= startDate);
  };

  const filteredEntries = filterByRange(timeEntries);
  const filteredProjects = filterByRange(projects);
  const filteredExpenses = filterByRange(expenses);

  // Calculate metrics
  const totalRevenue = filteredEntries.reduce((sum, entry) => sum + entry.amount, 0);
  const totalHours = filteredEntries.reduce((sum, entry) => sum + entry.duration, 0) / 60;
  const totalExpenses = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  const netProfit = totalRevenue - totalExpenses;
  const avgHourlyRate = totalHours > 0 ? totalRevenue / totalHours : 0;

  // Revenue by client
  const revenueByClient = clients.map(client => {
    const clientProjects = projects.filter(p => p.clientId === client.id);
    const revenue = clientProjects.reduce((sum, p) => sum + p.totalEarned, 0);
    return { name: client.name, revenue };
  }).filter(item => item.revenue > 0).sort((a, b) => b.revenue - a.revenue);

  // Project profitability
  const projectProfitability = projects.map(project => {
    const earned = project.totalEarned;
    const budget = project.budget;
    const profitMargin = budget > 0 ? ((earned - budget) / budget) * 100 : 0;
    return { name: project.title, earned, budget, profitMargin };
  }).filter(p => p.earned > 0).sort((a, b) => b.profitMargin - a.profitMargin);

  // Revenue data for chart
  const revenueData: RevenueData[] = React.useMemo(() => {
    const monthsMap = new Map<string, { revenue: number; hours: number; projects: Set<string> }>();

    filteredEntries.forEach((entry) => {
      const date = new Date(entry.createdAt);
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const month = `${months[date.getMonth()]} ${date.getFullYear()}`;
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
      .slice(-12);
  }, [filteredEntries]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Reports & Analytics</h1>
          <p className="text-muted-foreground">
            Comprehensive business insights and performance metrics
          </p>
        </div>
        <div className="flex gap-2">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="30days">Last 30 Days</option>
            <option value="90days">Last 90 Days</option>
            <option value="year">Last Year</option>
            <option value="all">All Time</option>
          </select>
          <Button variant="outline">
            <Download className="h-5 w-5 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(totalRevenue)}</div>
            <p className="text-xs text-muted-foreground mt-1">{Math.round(totalHours)} hours tracked</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{formatCurrency(totalExpenses)}</div>
            <p className="text-xs text-muted-foreground mt-1">{filteredExpenses.length} transactions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatCurrency(netProfit)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {totalRevenue > 0 ? Math.round((netProfit / totalRevenue) * 100) : 0}% margin
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Avg Hourly Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(avgHourlyRate)}/hr</div>
            <p className="text-xs text-muted-foreground mt-1">Across all projects</p>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Chart */}
      <RevenueChart data={revenueData} />

      {/* Two Column Layout */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Revenue by Client */}
        <Card>
          <CardHeader>
            <CardTitle>Top Clients by Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            {revenueByClient.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No client revenue data</p>
            ) : (
              <div className="space-y-3">
                {revenueByClient.slice(0, 5).map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-semibold">
                        {index + 1}
                      </div>
                      <span className="font-medium">{item.name}</span>
                    </div>
                    <span className="font-semibold text-green-600">{formatCurrency(item.revenue)}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Project Profitability */}
        <Card>
          <CardHeader>
            <CardTitle>Most Profitable Projects</CardTitle>
          </CardHeader>
          <CardContent>
            {projectProfitability.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No project data</p>
            ) : (
              <div className="space-y-3">
                {projectProfitability.slice(0, 5).map((project, index) => (
                  <div key={index} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm">{project.name}</span>
                      <span className={`text-sm font-semibold ${project.profitMargin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {project.profitMargin >= 0 ? '+' : ''}{project.profitMargin.toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Earned: {formatCurrency(project.earned)}</span>
                      <span>Budget: {formatCurrency(project.budget)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Project Status Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Project Status Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-4">
            {['active', 'completed', 'on-hold', 'cancelled'].map(status => {
              const count = filteredProjects.filter(p => p.status === status).length;
              const percentage = filteredProjects.length > 0 ? (count / filteredProjects.length) * 100 : 0;

              return (
                <div key={status} className="text-center">
                  <div className="text-3xl font-bold">{count}</div>
                  <div className="text-sm text-muted-foreground capitalize">{status}</div>
                  <div className="text-xs text-muted-foreground mt-1">{percentage.toFixed(0)}%</div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Performance Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-3">Work Statistics</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Projects:</span>
                  <span className="font-semibold">{filteredProjects.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Active Clients:</span>
                  <span className="font-semibold">{clients.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Hours Tracked:</span>
                  <span className="font-semibold">{Math.round(totalHours)}h</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Time Entries:</span>
                  <span className="font-semibold">{filteredEntries.length}</span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-3">Financial Overview</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Gross Revenue:</span>
                  <span className="font-semibold text-green-600">{formatCurrency(totalRevenue)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Expenses:</span>
                  <span className="font-semibold text-red-600">{formatCurrency(totalExpenses)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Net Profit:</span>
                  <span className={`font-semibold ${netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(netProfit)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Profit Margin:</span>
                  <span className="font-semibold">
                    {totalRevenue > 0 ? ((netProfit / totalRevenue) * 100).toFixed(1) : 0}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
