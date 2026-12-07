// [선택] 내 전용 시세 프록시 — Cloudflare Workers 무료 플랜 (하루 10만 회 무료)
// 공개 무료 프록시는 가끔 막히거나 느릴 수 있어서, 시세를 안정적으로 받고 싶을 때 사용합니다.
// 설정 방법은 README.md 의 "내 전용 프록시 만들기"를 참고하세요.
// 보안: Yahoo Finance 주소만 중계하도록 제한되어 있어 다른 용도로 악용될 수 없습니다.

const ALLOWED_HOSTS = ['query1.finance.yahoo.com', 'query2.finance.yahoo.com'];

export default {
  async fetch(request) {
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
    };
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });

    const target = new URL(request.url).searchParams.get('url');
    if (!target) return new Response('url 파라미터가 필요합니다', { status: 400, headers: cors });

    let t;
    try { t = new URL(target); } catch { return new Response('잘못된 주소', { status: 400, headers: cors }); }
    if (t.protocol !== 'https:' || !ALLOWED_HOSTS.includes(t.hostname)) {
      return new Response('허용되지 않은 주소', { status: 403, headers: cors });
    }

    const res = await fetch(t.toString(), {
      headers: { 'User-Agent': 'Mozilla/5.0', 'Accept': 'application/json' },
      cf: { cacheTtl: 30, cacheEverything: true },
    });
    return new Response(await res.text(), {
      status: res.status,
      headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'max-age=30' },
    });
  },
};
