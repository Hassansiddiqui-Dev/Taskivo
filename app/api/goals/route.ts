import { NextRequest } from 'next/server';
import { getAuthenticatedUser, unauthorizedResponse, serverErrorResponse, successResponse } from '@/lib/api-helpers';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const user = await getAuthenticatedUser();
        if (!user) return unauthorizedResponse();

        const goals = await prisma.goal.findMany({
            where: { userId: user.id },
            orderBy: { createdAt: 'desc' }
        });

        return successResponse(goals);
    } catch (error) {
        console.error('Error fetching goals:', error);
        return serverErrorResponse('Failed to fetch goals');
    }
}

export async function POST(request: NextRequest) {
    try {
        const user = await getAuthenticatedUser();
        if (!user) return unauthorizedResponse();

        const body = await request.json();
        const { id, title, description, type, target, current, period, startDate, endDate, status } = body;

        const goal = await prisma.goal.create({
            data: {
                id,
                userId: user.id,
                title,
                description,
                type,
                target,
                current,
                period,
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                status
            }
        });

        return successResponse(goal, 201);
    } catch (error) {
        console.error('Error creating goal:', error);
        return serverErrorResponse('Failed to create goal');
    }
}
