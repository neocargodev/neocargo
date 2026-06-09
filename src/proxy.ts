import { randomUUID } from 'crypto'
import { type NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { getSupabaseUrl, getSupabaseAnonKey } from '@/lib/env'

type SupabaseAuthError = {
    code?: string
    message?: string
}

function buildCspHeader(nonce: string, options: { isDevelopment: boolean, isHttps: boolean }): string {
    const { isDevelopment, isHttps } = options

    return [
        "default-src 'self'",
        `script-src 'self' 'strict-dynamic' 'wasm-unsafe-eval'${isDevelopment ? " 'unsafe-eval'" : ''} https: 'nonce-${nonce}'`,
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob: https://*.supabase.co",
        "font-src 'self' https://fonts.gstatic.com",
        `connect-src 'self'${isDevelopment ? ' http: ws:' : ''} https://*.supabase.co wss://*.supabase.co https://*.ingest.us.sentry.io https://o4511024847060992.ingest.us.sentry.io`,
        "media-src 'self'",
        "worker-src 'self' blob:",
        "frame-ancestors 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "object-src 'none'",
        ...(isHttps && !isDevelopment ? ['upgrade-insecure-requests'] : []),
    ].join('; ')
}

function isRefreshTokenNotFound(error: unknown): error is SupabaseAuthError {
    if (!error || typeof error !== 'object') {
        return false
    }

    const authError = error as SupabaseAuthError

    return authError.code === 'refresh_token_not_found'
        || authError.message === 'Invalid Refresh Token: Refresh Token Not Found'
}

function clearSupabaseAuthCookies(request: NextRequest, response: NextResponse) {
    request.cookies.getAll().forEach(({ name }) => {
        if (!name.startsWith('sb-')) {
            return
        }

        request.cookies.delete(name)
        response.cookies.set(name, '', {
            path: '/',
            maxAge: 0,
        })
    })
}

export async function proxy(request: NextRequest) {
    const nonce = randomUUID().replace(/-/g, '')
    const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim()
    const isHttps = forwardedProto ? forwardedProto === 'https' : request.nextUrl.protocol === 'https:'
    const isDevelopment = process.env.NODE_ENV === 'development'
    const cspHeader = buildCspHeader(nonce, { isDevelopment, isHttps })
    const requestHeaders = new Headers(request.headers)

    requestHeaders.set('x-nonce', nonce)
    requestHeaders.set('Content-Security-Policy', cspHeader)

    const url = request.nextUrl.clone()
    const path = url.pathname

    // Public routes: apply CSP only, skip Supabase auth (no session needed)
    if (path.startsWith('/quote')) {
        const response = NextResponse.next({ request: { headers: requestHeaders } })
        response.headers.set('x-nonce', nonce)
        response.headers.set('Content-Security-Policy', cspHeader)
        return response
    }

    let supabaseResponse = NextResponse.next({
        request: {
            headers: requestHeaders,
        },
    })

    const supabase = createServerClient(
        getSupabaseUrl(),
        getSupabaseAnonKey(),
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll()
                },
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
                    supabaseResponse = NextResponse.next({
                        request: {
                            headers: requestHeaders,
                        },
                    })
                    cookiesToSet.forEach(({ name, value, options }) =>
                        supabaseResponse.cookies.set(name, value, options)
                    )
                },
            },
        }
    )

    // IMPORTANT: Do not run code between createServerClient and
    // supabase.auth.getUser(). A simple mistake could make it very hard to debug
    // issues with users being randomly logged out.

    let user = null

    try {
        const { data } = await supabase.auth.getUser()
        user = data.user
    } catch (error) {
        if (isRefreshTokenNotFound(error)) {
            clearSupabaseAuthCookies(request, supabaseResponse)
        } else {
            throw error
        }
    }

    // 1. Rutas protegidas que requieren sesión
    const protectedPrefixes = ['/dashboard', '/catalog', '/directory', '/templates', '/settings']
    const isProtected = protectedPrefixes.some(prefix => path.startsWith(prefix))

    if (isProtected && !user) {
        url.pathname = '/login'
        return NextResponse.redirect(url)
    }

    // 2. Si ya tiene sesión → ir a dashboard
    if ((path === '/login' || path === '/') && user) {
        url.pathname = '/dashboard'
        return NextResponse.redirect(url)
    }

    // 3. Root sin sesión → login
    if (path === '/' && !user) {
        url.pathname = '/login'
        return NextResponse.redirect(url)
    }

    supabaseResponse.headers.set('x-nonce', nonce)
    supabaseResponse.headers.set('Content-Security-Policy', cspHeader)

    // IMPORTANT: You *must* return the supabaseResponse object as it is.
    return supabaseResponse
}

export const config = {
    matcher: [
        '/',
        '/quote/:path*',
        '/login',
        '/auth/:path*',
        '/dashboard/:path*',
        '/catalog/:path*',
        '/directory/:path*',
        '/templates/:path*',
        '/settings/:path*',
    ],
}
