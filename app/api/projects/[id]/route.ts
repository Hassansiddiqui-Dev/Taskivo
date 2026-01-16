import { NextRequest } from 'next/server';
import { getAuthenticatedUser, unauthorizedResponse, notFoundResponse, serverErrorResponse, successResponse } from '@/lib/api-helpers';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const user = await getAuthenticatedUser();
        if (!user) return unauthorizedResponse();

        const project = await prisma.project.findFirst({
            where: { id: params.id, userId: user.id },
            include: { client: true }
        });

        if (!project) return notFoundResponse('Project');
        return successResponse(project);
    } catch (error) {
        console.error('Error fetching project:', error);
        return serverErrorResponse('Failed to fetch project');
    }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const user = await getAuthenticatedUser();
        if (!user) return unauthorizedResponse();

        const body = await request.json();
        const { clientId, title, description, status, budget, hourlyRate, startDate, endDate, deadline, color, tags } = body;

        const result = await prisma.project.updateMany({
            where: { id: params.id, userId: user.id },
            data: {
                clientId,
                title,
                description,
                status,
                budget,
                hourlyRate,
                startDate: startDate ? new Date(startDate) : undefined,
                endDate: endDate ? new Date(endDate) : undefined,
                deadline: deadline ? new Date(deadline) : undefined,
                color,
                tags
            }
        });

        if (result.count === 0) return notFoundResponse('Project');

        const updatedProject = await prisma.project.findUnique({
            where: { id: params.id },
            include: { client: true }
        });

        return successResponse(updatedProject);
    } catch (error) {
        console.error('Error updating project:', error);
        return serverErrorResponse('Failed to update project');
    }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const user = await getAuthenticatedUser();
        if (!user) return unauthorizedResponse();

        const result = await prisma.project.deleteMany({
            where: { id: params.id, userId: user.id }
        });

        if (result.count === 0) return notFoundResponse('Project');
        return successResponse({ message: 'Project deleted successfully' });
    } catch (error) {
        console.error('Error deleting project:', error);
        return serverErrorResponse('Failed to delete project');
    }
}
