export interface Env {
  WEB3FORMS_ACCESS_KEY: string;
  TURNSTILE_SECRET_KEY: string;
  ALLOWED_ORIGINS?: string;
}

interface PagesContext<E = Env> {
  request: Request;
  env: E;
}

interface TurnstileVerifyResponse {
  success?: boolean;
  'error-codes'?: string[];
  hostname?: string;
  action?: string;
}

const JSON_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json; charset=utf-8',
};

const jsonResponse = (payload: unknown, status: number): Response =>
  new Response(JSON.stringify(payload), {
    status,
    headers: JSON_HEADERS,
  });

const isAllowedOrigin = (
  originHeader: string | null,
  requestUrl: string,
  allowedOriginsEnv?: string
): boolean => {
  if (!originHeader) return false;

  let parsedOrigin: URL;
  try {
    parsedOrigin = new URL(originHeader);
  } catch {
    return false;
  }

  // Reject origins with paths/queries/fragments or non-HTTP(S) schemes
  if (
    parsedOrigin.origin !== originHeader ||
    (parsedOrigin.protocol !== 'https:' && parsedOrigin.protocol !== 'http:')
  ) {
    return false;
  }

  const sameOrigin = new URL(requestUrl).origin;
  if (parsedOrigin.origin === sameOrigin) {
    return true;
  }

  if (parsedOrigin.origin === 'https://northbeam.devs.surf') {
    return true;
  }

  if (
    parsedOrigin.protocol === 'https:' &&
    parsedOrigin.port === '' &&
    parsedOrigin.hostname.endsWith('.pages.dev') &&
    parsedOrigin.hostname.length > '.pages.dev'.length
  ) {
    return true;
  }

  if (allowedOriginsEnv) {
    const configuredOrigins = allowedOriginsEnv
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean);

    for (const candidate of configuredOrigins) {
      try {
        if (new URL(candidate).origin === parsedOrigin.origin) {
          return true;
        }
      } catch {
        // Ignore malformed entries in ALLOWED_ORIGINS
      }
    }
  }

  return false;
};

export const onRequestPost = async (
  context: PagesContext<Env>
): Promise<Response> => {
  const { request, env } = context;

  const web3formsKey = env.WEB3FORMS_ACCESS_KEY?.trim();
  const turnstileSecret = env.TURNSTILE_SECRET_KEY?.trim();

  if (!web3formsKey || !turnstileSecret) {
    return jsonResponse(
      {
        success: false,
        message: 'Server contact configuration is incomplete.',
      },
      500
    );
  }

  const originHeader = request.headers.get('Origin');
  if (!isAllowedOrigin(originHeader, request.url, env.ALLOWED_ORIGINS)) {
    return jsonResponse(
      {
        success: false,
        message: 'Forbidden origin.',
      },
      403
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return jsonResponse(
      {
        success: false,
        message: 'Invalid JSON request body.',
      },
      400
    );
  }

  if (typeof rawBody !== 'object' || rawBody === null || Array.isArray(rawBody)) {
    return jsonResponse(
      {
        success: false,
        message: 'Request body must be a JSON object.',
      },
      400
    );
  }

  const clientPayload = rawBody as Record<string, unknown>;
  const turnstileToken = clientPayload['cf-turnstile-response'];

  if (
    typeof turnstileToken !== 'string' ||
    turnstileToken.trim().length === 0 ||
    turnstileToken.length > 2048
  ) {
    return jsonResponse(
      {
        success: false,
        message: 'Missing or invalid Turnstile verification token.',
      },
      400
    );
  }

  const verifyParams = new URLSearchParams();
  verifyParams.set('secret', turnstileSecret);
  verifyParams.set('response', turnstileToken.trim());

  const clientIp = request.headers.get('CF-Connecting-IP')?.trim();
  if (clientIp) {
    verifyParams.set('remoteip', clientIp);
  }

  let verifyData: TurnstileVerifyResponse;
  try {
    const verifyResponse = await fetch(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: verifyParams.toString(),
      }
    );

    if (!verifyResponse.ok) {
      return jsonResponse(
        {
          success: false,
          message: 'Turnstile verification service returned an error.',
        },
        502
      );
    }

    verifyData = (await verifyResponse.json()) as TurnstileVerifyResponse;
  } catch {
    return jsonResponse(
      {
        success: false,
        message: 'Unable to reach Turnstile verification service.',
      },
      502
    );
  }

  if (verifyData.success !== true) {
    return jsonResponse(
      {
        success: false,
        message: 'Security verification failed. Please retry.',
        'error-codes': verifyData['error-codes'] ?? [],
      },
      400
    );
  }

  const {
    access_key: _ignoredAccessKey,
    'cf-turnstile-response': _ignoredTurnstileToken,
    ...sanitizedFields
  } = clientPayload;

  const upstreamPayload = {
    ...sanitizedFields,
    access_key: web3formsKey,
  };

  try {
    const web3formsResponse = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(upstreamPayload),
    });

    const responseText = await web3formsResponse.text();
    let normalizedBody = responseText;

    try {
      const parsed = JSON.parse(responseText) as unknown;
      normalizedBody = JSON.stringify(parsed);
    } catch {
      normalizedBody = JSON.stringify({
        success: web3formsResponse.ok,
        message:
          responseText || 'Form delivery service returned an unexpected response.',
      });
    }

    return new Response(normalizedBody, {
      status: web3formsResponse.status,
      headers: JSON_HEADERS,
    });
  } catch {
    return jsonResponse(
      {
        success: false,
        message: 'Could not reach the form delivery service.',
      },
      502
    );
  }
};
