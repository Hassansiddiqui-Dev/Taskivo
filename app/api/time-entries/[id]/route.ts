import { NextRequest } from 'next/server';
import { getAuthenticatedUser, unauthorizedResponse, notFoundResponse, serverErrorResponse, successResponse } from '@/lib/api-helpers';
import { prisma } from '@/lib/prisma';

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const user = await getAuthenticatedUser();
        if (!user) return unauthorizedResponse();

        const body = await request.json();
        const { projectId, taskId, description, startTime, endTime, duration, hourlyRate, amount, isBillable } = body;

        const result = await prisma.timeEntry.updateMany({
            where: { id: params.id, userId: user.id },
            data: {
                projectId,
                taskId,
                description,
                startTime: startTime ? new Date(startTime) : undefined,
                endTime: endTime ? new Date(endTime) : undefined,
                duration,
                hourlyRate,
                amount,
                isBillable
            }
        });

        if (result.count === 0) return notFoundResponse('Time entry');

        const updated = await prisma.timeEntry.findUnique({
            where: { id: params.id },
            include: { project: true, task: true }
        });

        return successResponse(updated);
    } catch (error) {
        console.error('Error updating time entry:', error);
        return serverErrorResponse('Failed to update time entry');
    }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const user = await getAuthenticatedUser();
        if (!user) return unauthorizedResponse();

        const result = await prisma.timeEntry.deleteMany({
            where: { id: params.id, userId: user.id }
        });

        if (result.count === 0) return notFoundResponse('Time entry');
        return successResponse({ message: 'Time entry deleted successfully' });
    } catch (error) {
        console.error('Error deleting time entry:', error);
        return serverErrorResponse('Failed to delete time entry');
    }
}
