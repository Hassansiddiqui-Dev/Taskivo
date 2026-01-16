import { NextRequest } from 'next/server';
import { getAuthenticatedUser, unauthorizedResponse, serverErrorResponse, successResponse } from '@/lib/api-helpers';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const user = await getAuthenticatedUser();
        if (!user) return unauthorizedResponse();

        const timeEntries = await prisma.timeEntry.findMany({
            where: { userId: user.id },
            include: { project: true, task: true },
            orderBy: { startTime: 'desc' }
        });

        return successResponse(timeEntries);
    } catch (error) {
        console.error('Error fetching time entries:', error);
        return serverErrorResponse('Failed to fetch time entries');
    }
}

export async function POST(request: NextRequest) {
    try {
        const user = await getAuthenticatedUser();
        if (!user) return unauthorizedResponse();

        const body = await request.json();
        const { id, projectId, taskId, description, startTime, endTime, duration, hourlyRate, amount, isBillable } = body;

        const timeEntry = await prisma.timeEntry.create({
            data: {
                id,
                userId: user.id,
                projectId,
                taskId,
                description,
                startTime: new Date(startTime),
                endTime: endTime ? new Date(endTime) : null,
                duration,
                hourlyRate,
                amount,
                isBillable
            },
            include: { project: true, task: true }
        });

        return successResponse(timeEntry, 201);
    } catch (error) {
        console.error('Error creating time entry:', error);
        return serverErrorResponse('Failed to create time entry');
    }
}
