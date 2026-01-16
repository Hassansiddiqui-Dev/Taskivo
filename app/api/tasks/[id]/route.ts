import { NextRequest } from 'next/server';
import { getAuthenticatedUser, unauthorizedResponse, notFoundResponse, serverErrorResponse, successResponse } from '@/lib/api-helpers';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const user = await getAuthenticatedUser();
        if (!user) return unauthorizedResponse();

        const task = await prisma.task.findFirst({
            where: { id: params.id, userId: user.id },
            include: { project: true }
        });

        if (!task) return notFoundResponse('Task');
        return successResponse(task);
    } catch (error) {
        console.error('Error fetching task:', error);
        return serverErrorResponse('Failed to fetch task');
    }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const user = await getAuthenticatedUser();
        if (!user) return unauthorizedResponse();

        const body = await request.json();
        const { projectId, title, description, status, priority, dueDate, estimatedHours, actualHours, tags, completedAt } = body;

        const result = await prisma.task.updateMany({
            where: { id: params.id, userId: user.id },
            data: {
                projectId,
                title,
                description,
                status,
                priority,
                dueDate: dueDate ? new Date(dueDate) : undefined,
                estimatedHours,
                actualHours,
                tags,
                completedAt: completedAt ? new Date(completedAt) : undefined
            }
        });

        if (result.count === 0) return notFoundResponse('Task');

        const updatedTask = await prisma.task.findUnique({
            where: { id: params.id },
            include: { project: true }
        });

        return successResponse(updatedTask);
    } catch (error) {
        console.error('Error updating task:', error);
        return serverErrorResponse('Failed to update task');
    }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const user = await getAuthenticatedUser();
        if (!user) return unauthorizedResponse();

        const result = await prisma.task.deleteMany({
            where: { id: params.id, userId: user.id }
        });

        if (result.count === 0) return notFoundResponse('Task');
        return successResponse({ message: 'Task deleted successfully' });
    } catch (error) {
        console.error('Error deleting task:', error);
        return serverErrorResponse('Failed to delete task');
    }
}
