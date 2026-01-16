import { NextRequest } from 'next/server';
import { getAuthenticatedUser, unauthorizedResponse, notFoundResponse, serverErrorResponse, successResponse } from '@/lib/api-helpers';
import { prisma } from '@/lib/prisma';

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const user = await getAuthenticatedUser();
        if (!user) return unauthorizedResponse();

        const body = await request.json();
        const { invoiceNumber, clientId, projectId, status, issueDate, dueDate, paidDate, items, subtotal, taxRate, taxAmount, total, notes } = body;

        const result = await prisma.invoice.updateMany({
            where: { id: params.id, userId: user.id },
            data: {
                invoiceNumber,
                clientId,
                projectId,
                status,
                issueDate: issueDate ? new Date(issueDate) : undefined,
                dueDate: dueDate ? new Date(dueDate) : undefined,
                paidDate: paidDate ? new Date(paidDate) : undefined,
                items,
                subtotal,
                taxRate,
                taxAmount,
                total,
                notes
            }
        });

        if (result.count === 0) return notFoundResponse('Invoice');

        const updated = await prisma.invoice.findUnique({
            where: { id: params.id },
            include: { client: true, project: true, payments: true }
        });

        return successResponse(updated);
    } catch (error) {
        console.error('Error updating invoice:', error);
        return serverErrorResponse('Failed to update invoice');
    }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const user = await getAuthenticatedUser();
        if (!user) return unauthorizedResponse();

        const result = await prisma.invoice.deleteMany({
            where: { id: params.id, userId: user.id }
        });

        if (result.count === 0) return notFoundResponse('Invoice');
        return successResponse({ message: 'Invoice deleted successfully' });
    } catch (error) {
        console.error('Error deleting invoice:', error);
        return serverErrorResponse('Failed to delete invoice');
    }
}
