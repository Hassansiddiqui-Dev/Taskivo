'use client';

import React from 'react';
import { Plus, MoreVertical, Edit, Trash2, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useStore } from '@/store/useStore';
import {
  formatCurrency,
  formatDate,
  getStatusColor,
  generateId,
} from '@/lib/utils';
import type { Project, ProjectStatus } from '@/types';

export default function ProjectsPage() {
  const [state, setState] = React.useState(useStore.getState());

  React.useEffect(() => {
    const unsub = useStore.subscribe(setState);
    return () => unsub();
  }, []);

  const { projects, clients, addProject, updateProject, deleteProject } = state;
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingProject, setEditingProject] = React.useState<Project | null>(null);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [filterStatus, setFilterStatus] = React.useState<ProjectStatus | 'all'>('all');
  const [filterClient, setFilterClient] = React.useState<string>('all');
  const [showAdvancedFilters, setShowAdvancedFilters] = React.useState(false);
  const [dateRangeStart, setDateRangeStart] = React.useState<string>('');
  const [dateRangeEnd, setDateRangeEnd] = React.useState<string>('');
  const [budgetMin, setBudgetMin] = React.useState<string>('');
  const [budgetMax, setBudgetMax] = React.useState<string>('');

  const filteredProjects = projects.filter((project) => {
    // Text search
    const matchesSearch =
      project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.description.toLowerCase().includes(searchQuery.toLowerCase());

    // Status filter
    const matchesStatus = filterStatus === 'all' || project.status === filterStatus;

    // Client filter
    const matchesClient = filterClient === 'all' || project.clientId === filterClient;

    // Date range filter
    let matchesDateRange = true;
    if (dateRangeStart) {
      matchesDateRange = matchesDateRange && new Date(project.startDate) >= new Date(dateRangeStart);
    }
    if (dateRangeEnd) {
      matchesDateRange = matchesDateRange && new Date(project.startDate) <= new Date(dateRangeEnd);
    }

    // Budget range filter
    let matchesBudget = true;
    if (budgetMin) {
      matchesBudget = matchesBudget && project.budget >= parseFloat(budgetMin);
    }
    if (budgetMax) {
      matchesBudget = matchesBudget && project.budget <= parseFloat(budgetMax);
    }

    return matchesSearch && matchesStatus && matchesClient && matchesDateRange && matchesBudget;
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const projectData: Project = {
      id: editingProject?.id || generateId(),
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      clientId: formData.get('clientId') as string,
      status: (formData.get('status') as ProjectStatus) || 'active',
      startDate: new Date(formData.get('startDate') as string),
      deadline: formData.get('deadline')
        ? new Date(formData.get('deadline') as string)
        : undefined,
      budget: parseFloat(formData.get('budget') as string) || 0,
      hourlyRate: parseFloat(formData.get('hourlyRate') as string) || 0,
      totalHours: 0,
      totalEarned: 0,
      color: formData.get('color') as string,
      tags: (formData.get('tags') as string).split(',').map((t) => t.trim()),
      createdAt: editingProject?.createdAt || new Date(),
      updatedAt: new Date(),
    };

    if (editingProject) {
      updateProject(editingProject.id, projectData);
    } else {
      addProject(projectData);
    }

    setIsModalOpen(false);
    setEditingProject(null);
  };

  const handleEdit = (project: Project) => {
    setEditingProject(project);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this project?')) {
      deleteProject(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Projects</h1>
          <p className="text-muted-foreground">
            Manage your freelance projects and track progress
          </p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="h-5 w-5 mr-2" />
          New Project
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          {/* Basic Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search projects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {['all', 'active', 'completed', 'on-hold', 'cancelled'].map((status) => (
                <Button
                  key={status}
                  variant={filterStatus === status ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterStatus(status as ProjectStatus | 'all')}
                >
                  {status}
                </Button>
              ))}
            </div>
          </div>

          {/* Advanced Filters Toggle */}
          <div className="flex items-center justify-between border-t pt-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            >
              {showAdvancedFilters ? '▼' : '▶'} Advanced Filters
            </Button>
            {(filterClient !== 'all' || dateRangeStart || dateRangeEnd || budgetMin || budgetMax) && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setFilterClient('all');
                  setDateRangeStart('');
                  setDateRangeEnd('');
                  setBudgetMin('');
                  setBudgetMax('');
                }}
              >
                Clear Filters
              </Button>
            )}
          </div>

          {/* Advanced Filters Panel */}
          {showAdvancedFilters && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 border-t pt-4">
              {/* Client Filter */}
              <div>
                <Label htmlFor="filterClient" className="text-xs font-semibold mb-2 block">
                  Client
                </Label>
                <select
                  id="filterClient"
                  value={filterClient}
                  onChange={(e) => setFilterClient(e.target.value)}
                  className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="all">All Clients</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date Range */}
              <div>
                <Label className="text-xs font-semibold mb-2 block">Start Date Range</Label>
                <div className="flex gap-2">
                  <Input
                    type="date"
                    value={dateRangeStart}
                    onChange={(e) => setDateRangeStart(e.target.value)}
                    className="h-9 text-sm"
                    placeholder="From"
                  />
                  <Input
                    type="date"
                    value={dateRangeEnd}
                    onChange={(e) => setDateRangeEnd(e.target.value)}
                    className="h-9 text-sm"
                    placeholder="To"
                  />
                </div>
              </div>

              {/* Budget Range */}
              <div>
                <Label className="text-xs font-semibold mb-2 block">Budget Range ($)</Label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    value={budgetMin}
                    onChange={(e) => setBudgetMin(e.target.value)}
                    className="h-9 text-sm"
                    placeholder="Min"
                  />
                  <Input
                    type="number"
                    value={budgetMax}
                    onChange={(e) => setBudgetMax(e.target.value)}
                    className="h-9 text-sm"
                    placeholder="Max"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Results Count */}
          <div className="text-sm text-muted-foreground border-t pt-3">
            Showing {filteredProjects.length} of {projects.length} projects
          </div>
        </CardContent>
      </Card>

      {/* Projects Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredProjects.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <p className="text-muted-foreground mb-4">No projects found</p>
              <Button onClick={() => setIsModalOpen(true)}>
                <Plus className="h-5 w-5 mr-2" />
                Create your first project
              </Button>
            </CardContent>
          </Card>
        ) : (
          filteredProjects.map((project) => {
            const client = clients.find((c) => c.id === project.clientId);
            return (
              <Card key={project.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{project.title}</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {client?.name || 'No client'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getStatusColor(project.status)}>
                        {project.status}
                      </Badge>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-5 w-5" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {project.description}
                  </p>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Budget:</span>
                      <span className="font-semibold">
                        {formatCurrency(project.budget)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Earned:</span>
                      <span className="font-semibold text-green-600">
                        {formatCurrency(project.totalEarned)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Hours:</span>
                      <span className="font-semibold">{project.totalHours}h</span>
                    </div>
                    {project.deadline && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Deadline:</span>
                        <span>{formatDate(project.deadline)}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleEdit(project)}
                    >
                      <Edit className="h-3 w-3 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleDelete(project.id)}
                    >
                      <Trash2 className="h-3 w-3 mr-1" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto m-4">
            <CardHeader>
              <CardTitle>
                {editingProject ? 'Edit Project' : 'Create New Project'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="title">Project Title *</Label>
                  <Input
                    id="title"
                    name="title"
                    defaultValue={editingProject?.title}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <textarea
                    id="description"
                    name="description"
                    defaultValue={editingProject?.description}
                    className="w-full min-h-[100px] rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="clientId">Client</Label>
                    <select
                      id="clientId"
                      name="clientId"
                      defaultValue={editingProject?.clientId}
                      className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="">Select client</option>
                      {clients.map((client) => (
                        <option key={client.id} value={client.id}>
                          {client.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="status">Status</Label>
                    <select
                      id="status"
                      name="status"
                      defaultValue={editingProject?.status || 'active'}
                      className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="active">Active</option>
                      <option value="completed">Completed</option>
                      <option value="on-hold">On Hold</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="budget">Budget ($)</Label>
                    <Input
                      id="budget"
                      name="budget"
                      type="number"
                      step="0.01"
                      defaultValue={editingProject?.budget}
                    />
                  </div>

                  <div>
                    <Label htmlFor="hourlyRate">Hourly Rate ($)</Label>
                    <Input
                      id="hourlyRate"
                      name="hourlyRate"
                      type="number"
                      step="0.01"
                      defaultValue={editingProject?.hourlyRate}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="startDate">Start Date</Label>
                    <Input
                      id="startDate"
                      name="startDate"
                      type="date"
                      defaultValue={
                        editingProject
                          ? new Date(editingProject.startDate)
                            .toISOString()
                            .split('T')[0]
                          : new Date().toISOString().split('T')[0]
                      }
                    />
                  </div>

                  <div>
                    <Label htmlFor="deadline">Deadline</Label>
                    <Input
                      id="deadline"
                      name="deadline"
                      type="date"
                      defaultValue={
                        editingProject?.deadline
                          ? new Date(editingProject.deadline)
                            .toISOString()
                            .split('T')[0]
                          : ''
                      }
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="color">Color</Label>
                  <Input
                    id="color"
                    name="color"
                    type="color"
                    defaultValue={editingProject?.color || '#3b82f6'}
                  />
                </div>

                <div>
                  <Label htmlFor="tags">Tags (comma separated)</Label>
                  <Input
                    id="tags"
                    name="tags"
                    defaultValue={editingProject?.tags.join(', ')}
                    placeholder="web, design, react"
                  />
                </div>

                <div className="flex gap-2 justify-end pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsModalOpen(false);
                      setEditingProject(null);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">
                    {editingProject ? 'Update' : 'Create'} Project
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
