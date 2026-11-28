import { NextResponse } from 'next/server';

export function handleGeminiError(
  err: unknown,
  route: string,
  modelName: string,
  aborted = false
) {
  const errObj = err as {
    name?: string;
    status?: number;
    code?: string | number;
    message?: string;
  };

  const status = typeof errObj?.status === 'number' ? errObj.status : undefined;
  const name = errObj?.name || 'Error';
  const rawMessage = typeof errObj?.message === 'string' ? errObj.message : '';

  // Safe server-side log: never log API keys, headers, or uploaded document contents
  console.error('[ProofPath AI Error]', {
    route,
    model: modelName,
    name,
    status: status ?? null,
    summary: rawMessage.slice(0, 300),
  });

  const lower = rawMessage.toLowerCase();

  if (aborted || name === 'AbortError' || lower.includes('abort')) {
    return NextResponse.json(
      { error: 'The AI analysis request timed out. Please try again.', code: 'TIMEOUT' },
      { status: 504 }
    );
  }

  if (
    status === 401 ||
    status === 403 ||
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('unauthenticated') ||
    lower.includes('permission_denied')
  ) {
    return NextResponse.json(
      {
        error:
          'Invalid or unauthorized Gemini API key configured on the server. Check GEMINI_API_KEY.',
        code: 'INVALID_API_KEY',
      },
      { status: 401 }
    );
  }

  if (status === 404 || lower.includes('not_found') || lower.includes('is no longer available')) {
    return NextResponse.json(
      {
        error: `Configured Gemini model (${modelName}) was not found or is unavailable. Update GEMINI_MODEL (e.g. gemini-3.5-flash-lite).`,
        code: 'MODEL_NOT_FOUND',
      },
      { status: 400 }
    );
  }

  if (
    status === 429 ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('rate limit')
  ) {
    return NextResponse.json(
      {
        error:
          'Gemini API rate limit or quota reached. Please wait a moment and retry, or use "Try Demo Analysis".',
        code: 'RATE_LIMITED',
      },
      { status: 429 }
    );
  }

  if (status === 503 || lower.includes('unavailable') || lower.includes('high demand')) {
    return NextResponse.json(
      {
        error:
          'The Gemini model is temporarily experiencing high demand. Please retry in a few seconds.',
        code: 'MODEL_UNAVAILABLE',
      },
      { status: 503 }
    );
  }

  if (status === 400 || lower.includes('invalid_argument')) {
    return NextResponse.json(
      {
        error: 'The AI provider rejected the request format or image payload.',
        code: 'INVALID_REQUEST',
      },
      { status: 400 }
    );
  }

  if (
    lower.includes('fetch failed') ||
    lower.includes('enotfound') ||
    lower.includes('econnrefused') ||
    lower.includes('etimedout')
  ) {
    return NextResponse.json(
      {
        error: 'Network error reaching the Gemini API. Check server connectivity and retry.',
        code: 'NETWORK_ERROR',
      },
      { status: 502 }
    );
  }

  return NextResponse.json(
    {
      error: 'Unable to complete live AI analysis right now. Please retry or use the demo scenarios.',
      code: 'PROVIDER_ERROR',
    },
    { status: 502 }
  );
}
