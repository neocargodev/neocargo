const accountId = process.env.CLOUDFLARE_ACCOUNT_ID || '25f1aa9a2e8bb380f7e43db2edc263be';
const apiToken = process.env.CLOUDFLARE_API_TOKEN;
const bucketName = process.env.R2_BUCKET_NAME || 'neocargo';

if (!apiToken) {
    console.warn('⚠️ Cloudflare R2 credentials (CLOUDFLARE_API_TOKEN) are missing in environment variables.');
}

/**
 * Uploads an object to R2 via Cloudflare REST API.
 */
export async function putR2Object(key: string, body: Buffer, contentType: string): Promise<boolean> {
    if (!apiToken) throw new Error('Falta CLOUDFLARE_API_TOKEN en el servidor');
    const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/r2/buckets/${bucketName}/objects/${key}`;
    
    const res = await fetch(url, {
        method: 'PUT',
        headers: {
            Authorization: `Bearer ${apiToken}`,
            'Content-Type': contentType,
        },
        body: body as any,
    });
    
    if (!res.ok) {
        const text = await res.text();
        throw new Error(`R2 upload failed: ${res.statusText} - ${text}`);
    }
    return true;
}

/**
 * Deletes an object from R2 via Cloudflare REST API.
 */
export async function deleteR2Object(key: string): Promise<boolean> {
    if (!apiToken) throw new Error('Falta CLOUDFLARE_API_TOKEN en el servidor');
    const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/r2/buckets/${bucketName}/objects/${key}`;
    
    const res = await fetch(url, {
        method: 'DELETE',
        headers: {
            Authorization: `Bearer ${apiToken}`,
        },
    });
    
    if (!res.ok) {
        const text = await res.text();
        throw new Error(`R2 delete failed: ${res.statusText} - ${text}`);
    }
    return true;
}

/**
 * Downloads an object from R2 via Cloudflare REST API.
 */
export async function getR2Object(key: string): Promise<{ body: ArrayBuffer; contentType: string }> {
    if (!apiToken) throw new Error('Falta CLOUDFLARE_API_TOKEN en el servidor');
    const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/r2/buckets/${bucketName}/objects/${key}`;
    
    const res = await fetch(url, {
        headers: {
            Authorization: `Bearer ${apiToken}`,
        },
    });
    
    if (!res.ok) {
        throw new Error(`R2 fetch failed: ${res.statusText}`);
    }
    
    const contentType = res.headers.get('Content-Type') || 'image/jpeg';
    const body = await res.arrayBuffer();
    return { body, contentType };
}
