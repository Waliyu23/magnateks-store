import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

type RouteContext = {
  params: {
    nextauth?: string[];
  };
};

const passThroughMethods = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

async function proxyToBackend(request: NextRequest, context: RouteContext) {
  const segments = context.params.nextauth || [];
  const targetPath = segments.join('/');
  const targetUrl = `${API_URL}/auth/${targetPath}`;

  const contentType = request.headers.get('content-type');
  const authorization = request.headers.get('authorization');

  const headers: HeadersInit = {};
  if (contentType) headers['Content-Type'] = contentType;
  if (authorization) headers.Authorization = authorization;

  const body =
    passThroughMethods.has(request.method) && request.body
      ? await request.text()
      : undefined;

  const upstream = await fetch(targetUrl, {
    method: request.method,
    headers,
    body,
  });

  const payload = await upstream.text();

  return new NextResponse(payload, {
    status: upstream.status,
    headers: {
      'Content-Type': upstream.headers.get('content-type') || 'application/json; charset=utf-8',
    },
  });
}

export async function GET(request: NextRequest, context: RouteContext) {
  return proxyToBackend(request, context);
}

export async function POST(request: NextRequest, context: RouteContext) {
  return proxyToBackend(request, context);
}

export async function PUT(request: NextRequest, context: RouteContext) {
  return proxyToBackend(request, context);
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  return proxyToBackend(request, context);
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  return proxyToBackend(request, context);
}
