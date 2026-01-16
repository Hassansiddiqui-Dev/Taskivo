import { NextRequest } from 'next/server';
import { getAuthenticatedUser, unauthorizedResponse, notFoundResponse, serverErrorResponse, successResponse } from '@/lib/api-helpers';
import { prisma } from '@/lib/prisma';

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const user = await getAuthenticatedUser();
        if (!user) return unauthorizedResponse();

        const body = await request.json();
        const { projectId, description, title, category, amount, date, receiptUrl, isDeductible } = body;

        const result = await prisma.expense.updateMany({
            where: { id: params.id, userId: user.id },
            data: {
                projectId,
                description,
                title,
                category,
                amount,
                date: date ? new Date(date) : undefined,
                receiptUrl,
                isDeductible
            }
        });

        if (result.count === 0) return notFoundResponse('Expense');

        const updated = await prisma.expense.findUnique({
            where: { id: params.id },
            include: { project: true }
        });

        return successResponse(updated);
    } catch (error) {
        console.error('Error updating expense:', error);
        return serverErrorResponse('Failed to update expense');
    }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const user = await getAuthenticatedUser();
        if (!user) return unauthorizedResponse();

        const result = await prisma.expense.deleteMany({
            where: { id: params.id, userId: user.id }
        });

        if (result.count === 0) return notFoundResponse('Expense');
        return successResponse({ message: 'Expense deleted successfully' });
    } catch (error) {
        console.error('Error deleting expense:', error);
        return serverErrorResponse('Failed to delete expense');
    }
}
