import process from 'node:process';
import {
  runCatatanRekomendasiAi,
  CatatanRekomendasiRequest,
} from '../../server/catatanRekomendasiAi';

export default async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    });
  }

  if (req.method !== 'POST') {
    return Response.json(
      { error: 'Method Not Allowed. Gunakan POST.' },
      { status: 405 }
    );
  }

  try {
    const rawBody = await req.json().catch(() => null);
    if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
      return Response.json(
        { error: 'Format data permintaan tidak valid.' },
        { status: 400 }
      );
    }
    const body = rawBody as CatatanRekomendasiRequest;
    const netlifyEnv = (globalThis as any)?.Netlify?.env;
    const apiKey =
      (typeof netlifyEnv?.get === 'function' ? netlifyEnv.get('GEMINI_API_KEY') : undefined) ||
      process.env.GEMINI_API_KEY;
    const result = await runCatatanRekomendasiAi(body, apiKey);
    return Response.json(result.payload, {
      status: result.status,
      headers: {
        'Cache-Control': 'no-store',
      },
    });
  } catch (err: any) {
    return Response.json(
      {
        error: `Gagal memproses Catatan Rekomendasi AI: ${err?.message || 'Terjadi kendala pada Netlify Function.'}`,
      },
      { status: 500 }
    );
  }
}
