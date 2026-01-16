import { NextRequest } from 'next/server';
import { getAuthenticatedUser, unauthorizedResponse, serverErrorResponse, successResponse } from '@/lib/api-helpers';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const user = await getAuthenticatedUser();
        if (!user) return unauthorizedResponse();

        const invoices = await prisma.invoice.findMany({
            where: { userId: user.id },
            include: { client: true, project: true, payments: true },
            orderBy: { createdAt: 'desc' }
        });

        return successResponse(invoices);
    } catch (error) {
        console.error('Error fetching invoices:', error);
        return serverErrorResponse('Failed to fetch invoices');
    }
}

export async function POST(request: NextRequest) {
    try {
        const user = await getAuthenticatedUser();
        if (!user) return unauthorizedResponse();

        const body = await request.json();
        const { id, invoiceNumber, clientId, projectId, status, issueDate, dueDate, paidDate, items, subtotal, taxRate, taxAmount, total, notes } = body;

        const invoice = await prisma.invoice.create({
            data: {
                id,
                userId: user.id,
                invoiceNumber,
                clientId,
                projectId,
                status,
                issueDate: new Date(issueDate),
                dueDate: new Date(dueDate),
                paidDate: paidDate ? new Date(paidDate) : null,
                items,
                subtotal,
                taxRate,
                taxAmount,
                total,
                notes
            },
            include: { client: true, project: true, payments: true }
        });

        return successResponse(invoice, 201);
    } catch (error) {
        console.error('Error creating invoice:', error);
        return serverErrorResponse('Failed to create invoice');
    }
}
