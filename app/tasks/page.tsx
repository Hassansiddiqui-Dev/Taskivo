'use client';

import React from 'react';
import { Plus, MoreVertical, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useStore } from '@/store/useStore';
import {
  formatDate,
  getStatusColor,
  getPriorityColor,
  generateId,
} from '@/lib/utils';
import type { Task, TaskStatus, TaskPriority } from '@/types';

import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';

const taskStatuses: TaskStatus[] = ['todo', 'in-progress', 'review', 'completed'];

export default function TasksPage() {
  const [state, setState] = React.useState(useStore.getState());

  React.useEffect(() => {
    const unsub = useStore.subscribe(setState);
    return () => unsub();
  }, []);

  const { tasks, projects, addTask, updateTask, deleteTask } = state;
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingTask, setEditingTask] = React.useState<Task | null>(null);
  // Hydration fix for dnd
  const [isMounted, setIsMounted] = React.useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  const groupedTasks = taskStatuses.reduce((acc, status) => {
    acc[status] = tasks.filter((task) => task.status === status);
    return acc;
  }, {} as Record<TaskStatus, Task[]>);

  const onDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const newStatus = destination.droppableId as TaskStatus;

    updateTask(draggableId, {
      status: newStatus,
      completedAt: newStatus === 'completed' ? new Date() : undefined,
    });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const taskData: Task = {
      id: editingTask?.id || generateId(),
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      projectId: formData.get('projectId') as string,
      status: (formData.get('status') as TaskStatus) || 'todo',
      priority: (formData.get('priority') as TaskPriority) || 'medium',
      dueDate: formData.get('dueDate')
        ? new Date(formData.get('dueDate') as string)
        : undefined,
      estimatedHours: parseFloat(formData.get('estimatedHours') as string) || undefined,
      actualHours: editingTask?.actualHours || 0,
      tags: (formData.get('tags') as string).split(',').map((t) => t.trim()).filter(Boolean),
      createdAt: editingTask?.createdAt || new Date(),
      updatedAt: new Date(),
      completedAt: editingTask?.completedAt,
    };

    if (editingTask) {
      updateTask(editingTask.id, taskData);
    } else {
      addTask(taskData);
    }

    setIsModalOpen(false);
    setEditingTask(null);
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this task?')) {
      deleteTask(id);
    }
  };

  const handleStatusChange = (taskId: string, newStatus: TaskStatus) => {
    updateTask(taskId, {
      status: newStatus,
      completedAt: newStatus === 'completed' ? new Date() : undefined,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Tasks</h1>
          <p className="text-muted-foreground">
            Manage and track your project tasks
          </p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="h-5 w-5 mr-2" />
          New Task
        </Button>
      </div>

      {/* Kanban Board */}
      {isMounted && (
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {taskStatuses.map((status) => (
              <div key={status} className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold capitalize flex items-center gap-2">
                    {status.replace('-', ' ')}
                    <Badge variant="secondary">{groupedTasks[status].length}</Badge>
                  </h3>
                </div>

                <Droppable droppableId={status}>
                  {(provided) => (
                    <div
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                      className="space-y-2 min-h-[200px]"
                    >
                      {groupedTasks[status].length === 0 ? (
                        <Card className="bg-muted/50 border-dashed">
                          <CardContent className="p-4 text-center text-sm text-muted-foreground">
                            No tasks
                          </CardContent>
                        </Card>
                      ) : (
                        groupedTasks[status].map((task, index) => {
                          const project = projects.find((p) => p.id === task.projectId);
                          return (
                            <Draggable key={task.id} draggableId={task.id} index={index}>
                              {(provided) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                >
                                  <Card className="cursor-move hover:shadow-md transition-shadow">
                                    <CardContent className="p-4 space-y-2">
                                      <div className="flex items-start justify-between gap-2">
                                        <h4 className="font-medium text-sm flex-1">{task.title}</h4>
                                        <div className="flex items-center gap-1">
                                          <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6"
                                            onClick={() => handleEdit(task)}
                                          >
                                            <Edit className="h-3 w-3" />
                                          </Button>
                                          <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6"
                                            onClick={() => handleDelete(task.id)}
                                          >
                                            <Trash2 className="h-3 w-3" />
                                          </Button>
                                        </div>
                                      </div>

                                      {task.description && (
                                        <p className="text-xs text-muted-foreground line-clamp-2">
                                          {task.description}
                                        </p>
                                      )}

                                      <div className="flex items-center gap-2">
                                        <Badge className={getPriorityColor(task.priority)}>
                                          {task.priority}
                                        </Badge>
                                        {project && (
                                          <Badge variant="outline" className="text-xs">
                                            {project.title}
                                          </Badge>
                                        )}
                                      </div>

                                      {task.dueDate && (
                                        <p className="text-xs text-muted-foreground">
                                          Due: {formatDate(task.dueDate)}
                                        </p>
                                      )}

                                      {task.estimatedHours && (
                                        <p className="text-xs text-muted-foreground">
                                          Est: {task.estimatedHours}h
                                          {task.actualHours ? ` / Actual: ${task.actualHours}h` : ''}
                                        </p>
                                      )}
                                    </CardContent>
                                  </Card>
                                </div>
                              )}
                            </Draggable>
                          );
                        })
                      )}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            ))}
          </div>
        </DragDropContext>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto m-4">
            <CardHeader>
              <CardTitle>
                {editingTask ? 'Edit Task' : 'Create New Task'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="title">Task Title *</Label>
                  <Input
                    id="title"
                    name="title"
                    defaultValue={editingTask?.title}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <textarea
                    id="description"
                    name="description"
                    defaultValue={editingTask?.description}
                    className="w-full min-h-[100px] rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="projectId">Project *</Label>
                    <select
                      id="projectId"
                      name="projectId"
                      defaultValue={editingTask?.projectId}
                      required
                      className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="">Select project</option>
                      {projects.map((project) => (
                        <option key={project.id} value={project.id}>
                          {project.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="status">Status</Label>
                    <select
                      id="status"
                      name="status"
                      defaultValue={editingTask?.status || 'todo'}
                      className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="todo">To Do</option>
                      <option value="in-progress">In Progress</option>
                      <option value="review">Review</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="priority">Priority</Label>
                    <select
                      id="priority"
                      name="priority"
                      defaultValue={editingTask?.priority || 'medium'}
                      className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="dueDate">Due Date</Label>
                    <Input
                      id="dueDate"
                      name="dueDate"
                      type="date"
                      defaultValue={
                        editingTask?.dueDate
                          ? new Date(editingTask.dueDate)
                            .toISOString()
                            .split('T')[0]
                          : ''
                      }
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="estimatedHours">Estimated Hours</Label>
                  <Input
                    id="estimatedHours"
                    name="estimatedHours"
                    type="number"
                    step="0.5"
                    defaultValue={editingTask?.estimatedHours}
                  />
                </div>

                <div>
                  <Label htmlFor="tags">Tags (comma separated)</Label>
                  <Input
                    id="tags"
                    name="tags"
                    defaultValue={editingTask?.tags.join(', ')}
                    placeholder="bug, feature, urgent"
                  />
                </div>

                <div className="flex gap-2 justify-end pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsModalOpen(false);
                      setEditingTask(null);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">
                    {editingTask ? 'Update' : 'Create'} Task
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
