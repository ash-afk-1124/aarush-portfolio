// Preloaded into the test server only. It answers for Resend, so no test can send an email.
const realFetch = globalThis.fetch;

globalThis.fetch = async (input, init) => {
  const url = String(input instanceof Request ? input.url : input);
  if (!url.startsWith('https://api.resend.com')) return realFetch(input, init);
  await new Promise((resolve) => setTimeout(resolve, 500));
  const accepted = !String(init?.body).includes('PROVIDER_DOWN');
  return new Response(JSON.stringify(accepted ? { id: 'test' } : { message: 'down' }), { status: accepted ? 200 : 500 });
};
