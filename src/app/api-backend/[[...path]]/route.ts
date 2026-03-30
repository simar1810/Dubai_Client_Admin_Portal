import { NextRequest, NextResponse } from "next/server";

const backendBase = process.env.BACKEND_PROXY_TARGET?.replace(/\/$/, "");

function forwardHeaders(req: NextRequest): Headers {
  const h = new Headers();
  for (const name of [
    "authorization",
    "content-type",
    "x-tenant-id",
    "accept",
    "accept-language",
  ] as const) {
    const v = req.headers.get(name);
    if (v) h.set(name, v);
  }
  h.set("ngrok-skip-browser-warning", "69420");
  return h;
}

async function proxy(
  req: NextRequest,
  params: Promise<{ path?: string[] }>
): Promise<NextResponse> {
  if (!backendBase) {
    return NextResponse.json(
      { error: "BACKEND_PROXY_TARGET is not set" },
      { status: 502 }
    );
  }

  const { path } = await params;
  const suffix = path?.length ? path.join("/") : "";
  const u = new URL(req.url);
  const targetUrl = suffix
    ? `${backendBase}/${suffix}${u.search}`
    : `${backendBase}${u.search}`;

  const init: RequestInit = {
    method: req.method,
    headers: forwardHeaders(req),
    redirect: "manual",
  };

  if (req.method !== "GET" && req.method !== "HEAD") {
    const buf = await req.arrayBuffer();
    if (buf.byteLength > 0) {
      init.body = buf;
    }
  }

  let upstream: Response;
  try {
    upstream = await fetch(targetUrl, init);
  } catch {
    return NextResponse.json(
      { error: "Upstream fetch failed" },
      { status: 502 }
    );
  }

  return new NextResponse(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: upstream.headers,
  });
}

export async function GET(
  req: NextRequest,
  ctx: { params: Promise<{ path?: string[] }> }
) {
  return proxy(req, ctx.params);
}

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ path?: string[] }> }
) {
  return proxy(req, ctx.params);
}

export async function PUT(
  req: NextRequest,
  ctx: { params: Promise<{ path?: string[] }> }
) {
  return proxy(req, ctx.params);
}

export async function PATCH(
  req: NextRequest,
  ctx: { params: Promise<{ path?: string[] }> }
) {
  return proxy(req, ctx.params);
}

export async function DELETE(
  req: NextRequest,
  ctx: { params: Promise<{ path?: string[] }> }
) {
  return proxy(req, ctx.params);
}

export async function HEAD(
  req: NextRequest,
  ctx: { params: Promise<{ path?: string[] }> }
) {
  return proxy(req, ctx.params);
}

export async function OPTIONS(
  req: NextRequest,
  ctx: { params: Promise<{ path?: string[] }> }
) {
  return proxy(req, ctx.params);
}
