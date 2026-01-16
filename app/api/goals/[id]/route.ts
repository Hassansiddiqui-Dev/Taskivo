import { NextRequest } from 'next/server';
import { getAuthenticatedUser, unauthorizedResponse, notFoundResponse, serverErrorResponse, successResponse } from '@/lib/api-helpers';
import { prisma } from '@/lib/prisma';

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const user = await getAuthenticatedUser();
        if (!user) return unauthorizedResponse();

        const body = await request.json();
        const { title, description, type, target, current, period, startDate, endDate, status } = body;

        const result = await prisma.goal.updateMany({
            where: { id: params.id, userId: user.id },
            data: {
                title,
                description,
                type,
                target,
                current,
                period,
                startDate: startDate ? new Date(startDate) : undefined,
                endDate: endDate ? new Date(endDate) : undefined,
                status
            }
        });

        if (result.count === 0) return notFoundResponse('Goal');

        const updated = await prisma.goal.findUnique({
            where: { id: params.id }
        });

        return successResponse(updated);
    } catch (error) {
        console.error('Error updating goal:', error);
        return serverErrorResponse('Failed to update goal');
    }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const user = await getAuthenticatedUser();
        if (!user) return unauthorizedResponse();

        const result = await prisma.goal.deleteMany({
            where: { id: params.id, userId: user.id }
        });

        if (result.count === 0) return notFoundResponse('Goal');
        return successResponse({ message: 'Goal deleted successfully' });
    } catch (error) {
        console.error('Error deleting goal:', error);
        return serverErrorResponse('Failed to delete goal');
    }
}
