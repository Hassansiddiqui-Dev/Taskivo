// tasks/route.ts
import { NextRequest } from 'next/server';
import { getAuthenticatedUser, unauthorizedResponse, serverErrorResponse, successResponse } from '@/lib/api-helpers';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const user = await getAuthenticatedUser();
        if (!user) return unauthorizedResponse();

        const tasks = await prisma.task.findMany({
            where: { userId: user.id },
            include: { project: true },
            orderBy: { createdAt: 'desc' }
        });

        return successResponse(tasks);
    } catch (error) {
        console.error('Error fetching tasks:', error);
        return serverErrorResponse('Failed to fetch tasks');
    }
}

export async function POST(request: NextRequest) {
    try {
        const user = await getAuthenticatedUser();
        if (!user) return unauthorizedResponse();

        const body = await request.json();
        const { id, projectId, title, description, status, priority, dueDate, estimatedHours, actualHours, tags } = body;

        const task = await prisma.task.create({
            data: {
                id,
                userId: user.id,
                projectId,
                title,
                description,
                status,
                priority,
                dueDate: dueDate ? new Date(dueDate) : null,
                estimatedHours,
                actualHours,
                tags
            },
            include: { project: true }
        });

        return successResponse(task, 201);
    } catch (error) {
        console.error('Error creating task:', error);
        return serverErrorResponse('Failed to create task');
    }
}
