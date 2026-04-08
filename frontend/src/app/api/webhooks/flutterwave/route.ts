import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const verificationHash = request.headers.get('verif-hash');

    const upstream = await fetch(`${API_URL}/webhooks/flutterwave`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(verificationHash ? { 'verif-hash': verificationHash } : {}),
      },
      body,
    });

    const text = await upstream.text();

    return new NextResponse(text, {
      status: upstream.status,
      headers: {
        'Content-Type': upstream.headers.get('content-type') || 'text/plain; charset=utf-8',
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to proxy Flutterwave webhook',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
