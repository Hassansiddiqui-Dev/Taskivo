import { NextRequest } from 'next/server';
import { getAuthenticatedUser, unauthorizedResponse, serverErrorResponse, successResponse } from '@/lib/api-helpers';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const user = await getAuthenticatedUser();
        if (!user) return unauthorizedResponse();

        const expenses = await prisma.expense.findMany({
            where: { userId: user.id },
            include: { project: true },
            orderBy: { date: 'desc' }
        });

        return successResponse(expenses);
    } catch (error) {
        console.error('Error fetching expenses:', error);
        return serverErrorResponse('Failed to fetch expenses');
    }
}

export async function POST(request: NextRequest) {
    try {
        const user = await getAuthenticatedUser();
        if (!user) return unauthorizedResponse();

        const body = await request.json();
        const { id, projectId, description, title, category, amount, date, receiptUrl, isDeductible } = body;

        const expense = await prisma.expense.create({
            data: {
                id,
                userId: user.id,
                projectId,
                description,
                title,
                category,
                amount,
                date: new Date(date),
                receiptUrl,
                isDeductible
            },
            include: { project: true }
        });

        return successResponse(expense, 201);
    } catch (error) {
        console.error('Error creating expense:', error);
        return serverErrorResponse('Failed to create expense');
    }
}
