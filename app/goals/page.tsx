'use client';

import React from 'react';
import { Plus, Edit, Trash2, Target, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useStore } from '@/store/useStore';
import {
  formatCurrency,
  formatDate,
  generateId,
  calculatePercentage,
} from '@/lib/utils';
import type { Goal } from '@/types';

export default function GoalsPage() {
  const [state, setState] = React.useState(useStore.getState());

  React.useEffect(() => {
    const unsub = useStore.subscribe(setState);
    return () => unsub();
  }, []);

  const { goals, timeEntries, projects, clients, addGoal, updateGoal, deleteGoal } = state;
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingGoal, setEditingGoal] = React.useState<Goal | null>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const goalData: Goal = {
      id: editingGoal?.id || generateId(),
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      type: formData.get('type') as 'revenue' | 'hours' | 'projects' | 'clients',
      target: parseFloat(formData.get('target') as string) || 0,
      current: editingGoal?.current || 0,
      period: formData.get('period') as 'monthly' | 'quarterly' | 'yearly',
      startDate: new Date(formData.get('startDate') as string),
      endDate: new Date(formData.get('endDate') as string),
      isCompleted: false,
      createdAt: editingGoal?.createdAt || new Date(),
    };

    if (editingGoal) {
      updateGoal(editingGoal.id, goalData);
    } else {
      addGoal(goalData);
    }

    setIsModalOpen(false);
    setEditingGoal(null);
  };

  const handleEdit = (goal: Goal) => {
    setEditingGoal(goal);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this goal?')) {
      deleteGoal(id);
    }
  };

  const openModal = () => {
    setEditingGoal(null);
    setIsModalOpen(true);
  };

  // Calculate current progress for each goal
  const goalsWithProgress = goals.map(goal => {
    let current = 0;
    const now = new Date();
    const start = new Date(goal.startDate);
    const end = new Date(goal.endDate);

    // Filter data within goal period
    const inPeriod = (date: Date) => {
      return date >= start && date <= end;
    };

    switch (goal.type) {
      case 'revenue':
        current = timeEntries
          .filter(entry => inPeriod(new Date(entry.createdAt)))
          .reduce((sum, entry) => sum + entry.amount, 0);
        break;
      case 'hours':
        current = timeEntries
          .filter(entry => inPeriod(new Date(entry.createdAt)))
          .reduce((sum, entry) => sum + entry.duration, 0) / 60;
        break;
      case 'projects':
        current = projects
          .filter(project => inPeriod(new Date(project.createdAt)))
          .length;
        break;
      case 'clients':
        current = clients
          .filter(client => inPeriod(new Date(client.createdAt)))
          .length;
        break;
    }

    const percentage = calculatePercentage(current, goal.target);
    const isCompleted = current >= goal.target;

    return { ...goal, current, percentage, isCompleted };
  });

  const formatGoalValue = (value: number, type: string) => {
    switch (type) {
      case 'revenue':
        return formatCurrency(value);
      case 'hours':
        return `${Math.round(value)}h`;
      case 'projects':
      case 'clients':
        return Math.round(value).toString();
      default:
        return value.toString();
    }
  };

  const activeGoals = goalsWithProgress.filter(g => !g.isCompleted && new Date(g.endDate) >= new Date());
  const completedGoals = goalsWithProgress.filter(g => g.isCompleted);
  const expiredGoals = goalsWithProgress.filter(g => !g.isCompleted && new Date(g.endDate) < new Date());

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Goals</h1>
          <p className="text-muted-foreground">
            Set and track your business goals
          </p>
        </div>
        <Button onClick={openModal}>
          <Plus className="h-5 w-5 mr-2" />
          New Goal
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Active Goals</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeGoals.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{completedGoals.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {goals.length > 0 ? Math.round((completedGoals.length / goals.length) * 100) : 0}%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Goals */}
      {activeGoals.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Active Goals</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {activeGoals.map((goal) => (
              <Card key={goal.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{goal.title}</CardTitle>
                      {goal.description && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {goal.description}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(goal)}>
                        <Edit className="h-5 w-5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDelete(goal.id)}>
                        <Trash2 className="h-5 w-5" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Progress</span>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{goal.type}</Badge>
                      <Badge variant="outline">{goal.period}</Badge>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-semibold">{formatGoalValue(goal.current, goal.type)}</span>
                      <span className="text-muted-foreground">
                        of {formatGoalValue(goal.target, goal.type)}
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-3">
                      <div
                        className="bg-primary rounded-full h-3 transition-all"
                        style={{ width: `${Math.min(goal.percentage, 100)}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{goal.percentage}% complete</span>
                      <span>Ends {formatDate(goal.endDate)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Completed Goals */}
      {completedGoals.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Completed Goals 🎉</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {completedGoals.map((goal) => (
              <Card key={goal.id} className="border-green-200 bg-green-50/50 dark:bg-green-950/20">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg flex items-center gap-2">
                        {goal.title}
                        <Badge className="bg-green-600">Completed</Badge>
                      </CardTitle>
                      {goal.description && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {goal.description}
                        </p>
                      )}
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDelete(goal.id)}>
                      <Trash2 className="h-5 w-5" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-2xl font-bold text-green-600">
                        {formatGoalValue(goal.current, goal.type)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Target: {formatGoalValue(goal.target, goal.type)}
                      </p>
                    </div>
                    <Target className="h-12 w-12 text-green-600" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Expired Goals */}
      {expiredGoals.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Expired Goals</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {expiredGoals.map((goal) => (
              <Card key={goal.id} className="opacity-60">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{goal.title}</CardTitle>
                      <Badge variant="outline" className="mt-2">Expired</Badge>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDelete(goal.id)}>
                      <Trash2 className="h-5 w-5" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-muted-foreground">
                    Reached {formatGoalValue(goal.current, goal.type)} of {formatGoalValue(goal.target, goal.type)}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {goals.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Target className="h-20 w-20 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Goals Yet</h3>
            <p className="text-muted-foreground text-center max-w-md mb-4">
              Set your first goal to start tracking your progress and stay motivated!
            </p>
            <Button onClick={openModal}>
              <Plus className="h-5 w-5 mr-2" />
              Create Your First Goal
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto m-4">
            <CardHeader>
              <CardTitle>
                {editingGoal ? 'Edit Goal' : 'Create New Goal'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="title">Goal Title *</Label>
                  <Input
                    id="title"
                    name="title"
                    defaultValue={editingGoal?.title}
                    required
                    placeholder="e.g., Earn $10,000 this quarter"
                  />
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <textarea
                    id="description"
                    name="description"
                    defaultValue={editingGoal?.description}
                    className="w-full min-h-[80px] rounded-md border border-input bg-background px-3 py-2 text-sm"
                    placeholder="Add details about your goal..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="type">Goal Type *</Label>
                    <select
                      id="type"
                      name="type"
                      defaultValue={editingGoal?.type || 'revenue'}
                      required
                      className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="revenue">Revenue</option>
                      <option value="hours">Hours Worked</option>
                      <option value="projects">Projects Completed</option>
                      <option value="clients">New Clients</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="period">Time Period *</Label>
                    <select
                      id="period"
                      name="period"
                      defaultValue={editingGoal?.period || 'monthly'}
                      required
                      className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="monthly">Monthly</option>
                      <option value="quarterly">Quarterly</option>
                      <option value="yearly">Yearly</option>
                    </select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="target">Target Value *</Label>
                  <Input
                    id="target"
                    name="target"
                    type="number"
                    step="0.01"
                    defaultValue={editingGoal?.target}
                    required
                    placeholder="e.g., 10000"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="startDate">Start Date *</Label>
                    <Input
                      id="startDate"
                      name="startDate"
                      type="date"
                      defaultValue={
                        editingGoal
                          ? new Date(editingGoal.startDate).toISOString().split('T')[0]
                          : new Date().toISOString().split('T')[0]
                      }
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="endDate">End Date *</Label>
                    <Input
                      id="endDate"
                      name="endDate"
                      type="date"
                      defaultValue={
                        editingGoal
                          ? new Date(editingGoal.endDate).toISOString().split('T')[0]
                          : ''
                      }
                      required
                    />
                  </div>
                </div>

                <div className="flex gap-2 justify-end pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsModalOpen(false);
                      setEditingGoal(null);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">
                    {editingGoal ? 'Update' : 'Create'} Goal
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
