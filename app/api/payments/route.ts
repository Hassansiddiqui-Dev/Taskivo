import { NextRequest } from 'next/server';
import { getAuthenticatedUser, unauthorizedResponse, serverErrorResponse, successResponse } from '@/lib/api-helpers';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const user = await getAuthenticatedUser();
        if (!user) return unauthorizedResponse();

        const payments = await prisma.payment.findMany({
            where: { userId: user.id },
            include: { invoice: true },
            orderBy: { date: 'desc' }
        });

        return successResponse(payments);
    } catch (error) {
        console.error('Error fetching payments:', error);
        return serverErrorResponse('Failed to fetch payments');
    }
}

export async function POST(request: NextRequest) {
    try {
        const user = await getAuthenticatedUser();
        if (!user) return unauthorizedResponse();

        const body = await request.json();
        const { id, invoiceId, amount, method, transactionId, date, notes } = body;

        const payment = await prisma.payment.create({
            data: {
                id,
                userId: user.id,
                invoiceId,
                amount,
                method,
                transactionId,
                date: new Date(date),
                notes
            },
            include: { invoice: true }
        });

        return successResponse(payment, 201);
    } catch (error) {
        console.error('Error creating payment:', error);
        return serverErrorResponse('Failed to create payment');
    }
}
