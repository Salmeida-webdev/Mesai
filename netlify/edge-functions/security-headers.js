export default async function securityHeaders(request,context){
 const response=await context.next();
 if(!response.headers.get('content-type')?.includes('text/html'))return response;
 const nonce=btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18))));
 const html=(await response.text()).replace(/<script(?=[\s>])/gi,'<script nonce="'+nonce+'"');
 const headers=new Headers(response.headers);
 headers.set('Content-Security-Policy',[
  "default-src 'self'","script-src 'nonce-"+nonce+"' 'strict-dynamic' 'self'",
  "style-src 'self' 'unsafe-inline'","img-src 'self' data: blob:","font-src 'self'",
  "connect-src 'self' https://mesai-api-netlify.treinador-jhonysmariani-941.workers.dev",
  "worker-src 'self'","manifest-src 'self'","object-src 'none'","base-uri 'none'","frame-ancestors 'none'","form-action 'self'"
 ].join('; '));
 headers.set('Cache-Control','no-store');headers.delete('content-length');
 return new Response(html,{status:response.status,headers});
}
