import { NextRequest } from 'next/server';
import { getAuthenticatedUser, unauthorizedResponse, serverErrorResponse, successResponse } from '@/lib/api-helpers';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const user = await getAuthenticatedUser();
        if (!user) return unauthorizedResponse();

        const projects = await prisma.project.findMany({
            where: { userId: user.id },
            include: { client: true },
            orderBy: { createdAt: 'desc' }
        });

        return successResponse(projects);
    } catch (error) {
        console.error('Error fetching projects:', error);
        return serverErrorResponse('Failed to fetch projects');
    }
}

export async function POST(request: NextRequest) {
    try {
        const user = await getAuthenticatedUser();
        if (!user) return unauthorizedResponse();

        const body = await request.json();
        const { id, clientId, title, description, status, budget, hourlyRate, startDate, endDate, deadline, color, tags } = body;

        const project = await prisma.project.create({
            data: {
                id,
                userId: user.id,
                clientId,
                title,
                description,
                status,
                budget,
                hourlyRate,
                startDate: startDate ? new Date(startDate) : null,
                endDate: endDate ? new Date(endDate) : null,
                deadline: deadline ? new Date(deadline) : null,
                color,
                tags
            },
            include: { client: true }
        });

        return successResponse(project, 201);
    } catch (error) {
        console.error('Error creating project:', error);
        return serverErrorResponse('Failed to create project');
    }
}
