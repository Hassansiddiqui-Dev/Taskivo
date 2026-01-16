import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function getAuthenticatedUser() {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
        return null;
    }

    return {
        id: (session.user as any).id,
        email: session.user.email!,
        name: session.user.name
    };
}

export function unauthorizedResponse() {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}

export function notFoundResponse(resource: string = 'Resource') {
    return NextResponse.json({ error: `${resource} not found` }, { status: 404 });
}

export function serverErrorResponse(message: string = 'Internal server error') {
    return NextResponse.json({ error: message }, { status: 500 });
}

export function successResponse(data: any, status: number = 200) {
    return NextResponse.json(data, { status });
}
