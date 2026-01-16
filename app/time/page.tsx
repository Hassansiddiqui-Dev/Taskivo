'use client';

import React from 'react';
import { Play, Pause, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useStore } from '@/store/useStore';
import {
  formatCurrency,
  formatDate,
  formatTime,
  formatDuration,
  calculateDuration,
  generateId,
} from '@/lib/utils';
import type { TimeEntry } from '@/types';

export default function TimeTrackingPage() {
  const [state, setState] = React.useState(useStore.getState());

  React.useEffect(() => {
    const unsub = useStore.subscribe(setState);
    return () => unsub();
  }, []);

  const {
    timeEntries,
    projects,
    tasks,
    activeTimer,
    addTimeEntry,
    deleteTimeEntry,
    startTimer,
    stopTimer,
    updateTimeEntry,
  } = state;

  const [elapsedTime, setElapsedTime] = React.useState(0);
  const [selectedProject, setSelectedProject] = React.useState('');
  const [selectedTask, setSelectedTask] = React.useState('');
  const [description, setDescription] = React.useState('');

  // Timer effect
  React.useEffect(() => {
    let interval: NodeJS.Timeout;

    if (activeTimer) {
      interval = setInterval(() => {
        const duration = calculateDuration(
          new Date(activeTimer.startTime),
          new Date()
        );
        setElapsedTime(duration);
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activeTimer]);

  const handleStartTimer = () => {
    if (!selectedProject) {
      alert('Please select a project');
      return;
    }

    const project = projects.find((p) => p.id === selectedProject);
    if (!project) return;

    const newEntry: TimeEntry = {
      id: generateId(),
      projectId: selectedProject,
      taskId: selectedTask || undefined,
      description: description,
      startTime: new Date(),
      endTime: undefined,
      duration: 0,
      hourlyRate: project.hourlyRate,
      amount: 0,
      isBillable: true,
      createdAt: new Date(),
    };

    startTimer(newEntry);
    setElapsedTime(0);
  };

  const handleStopTimer = () => {
    if (!activeTimer) return;

    const endTime = new Date();
    const duration = calculateDuration(
      new Date(activeTimer.startTime),
      endTime
    );
    const amount = (duration / 60) * activeTimer.hourlyRate;

    const completedEntry: TimeEntry = {
      ...activeTimer,
      endTime,
      duration,
      amount,
    };

    addTimeEntry(completedEntry);
    stopTimer();
    setDescription('');
    setSelectedTask('');
    setElapsedTime(0);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this time entry?')) {
      deleteTimeEntry(id);
    }
  };

  // Sort entries by date (newest first)
  const sortedEntries = [...timeEntries].sort(
    (a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
  );

  // Calculate totals
  const totalHours = timeEntries.reduce((sum, entry) => sum + entry.duration, 0) / 60;
  const totalEarnings = timeEntries.reduce((sum, entry) => sum + entry.amount, 0);

  const availableTasks = tasks.filter((task) => task.projectId === selectedProject);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Time Tracking</h1>
        <p className="text-muted-foreground">
          Track your time and manage billable hours
        </p>
      </div>

      {/* Active Timer Card */}
      <Card>
        <CardHeader>
          <CardTitle>Time Tracker</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {activeTimer ? (
            <div className="space-y-4">
              <div className="text-center">
                <div className="text-5xl font-bold text-primary">
                  {formatDuration(elapsedTime)}
                </div>
                <p className="text-muted-foreground mt-2">
                  Tracking time for:{' '}
                  {projects.find((p) => p.id === activeTimer.projectId)?.title}
                </p>
                {activeTimer.description && (
                  <p className="text-sm text-muted-foreground">
                    {activeTimer.description}
                  </p>
                )}
              </div>
              <Button
                variant="destructive"
                className="w-full"
                onClick={handleStopTimer}
              >
                <Pause className="h-5 w-5 mr-2" />
                Stop Timer
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <Label htmlFor="project">Project *</Label>
                <select
                  id="project"
                  value={selectedProject}
                  onChange={(e) => {
                    setSelectedProject(e.target.value);
                    setSelectedTask('');
                  }}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">Select project</option>
                  {projects
                    .filter((p) => p.status === 'active')
                    .map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.title} - {formatCurrency(project.hourlyRate)}/hr
                      </option>
                    ))}
                </select>
              </div>

              {selectedProject && availableTasks.length > 0 && (
                <div>
                  <Label htmlFor="task">Task (Optional)</Label>
                  <select
                    id="task"
                    value={selectedTask}
                    onChange={(e) => setSelectedTask(e.target.value)}
                    className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="">Select task</option>
                    {availableTasks.map((task) => (
                      <option key={task.id} value={task.id}>
                        {task.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What are you working on?"
                />
              </div>

              <Button
                className="w-full"
                onClick={handleStartTimer}
                disabled={!selectedProject}
              >
                <Play className="h-5 w-5 mr-2" />
                Start Timer
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Hours</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalHours.toFixed(1)}h</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(totalEarnings)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Avg Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(totalHours > 0 ? totalEarnings / totalHours : 0)}/hr
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Time Entries List */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Time Entries</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {sortedEntries.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No time entries yet. Start tracking your time!
              </p>
            ) : (
              sortedEntries.map((entry) => {
                const project = projects.find((p) => p.id === entry.projectId);
                const task = entry.taskId
                  ? tasks.find((t) => t.id === entry.taskId)
                  : null;

                return (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{project?.title}</p>
                        {task && (
                          <span className="text-sm text-muted-foreground">
                            • {task.title}
                          </span>
                        )}
                      </div>
                      {entry.description && (
                        <p className="text-sm text-muted-foreground">
                          {entry.description}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        {formatDate(entry.startTime)} at {formatTime(entry.startTime)}
                        {entry.endTime &&
                          ` - ${formatTime(entry.endTime)}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-semibold">
                          {formatDuration(entry.duration)}
                        </p>
                        <p className="text-sm text-green-600">
                          {formatCurrency(entry.amount)}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(entry.id)}
                      >
                        <Trash2 className="h-5 w-5" />
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
