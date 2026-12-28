// The card page (index.html beside this, and test/ for Paddle's sandbox). Paddle's emails link here with ?_ptxn= and a
// transaction: Paddle.js, set up on a page with that in its address, opens Paddle's own card form for it by itself
// (developer.paddle.com, "Set your default payment link", read Dec 26 and 27, 2026). This page loads Paddle.js only then,
// and says what happened. The card is typed into Paddle's form, never here.
//
// The tokens are Paddle's client-side ones, the same as the app's (its src/paddle.ts): public by design, they only open checkouts.
(() => {
  const PADDLE = {
    live: { token: 'live_d0c76c38e8500d02c681ca8279d' },
    sandbox: { token: 'test_3408192c999d07a69450ed1b731', sandbox: true },
  };
  const setup = PADDLE[document.currentScript.dataset.paddle];
  const says = document.getElementById('card-says'), again = document.getElementById('card-again');
  const txn = new URLSearchParams(location.search).get('_ptxn');
  if (!setup || !txn || !/^txn_[a-z0-9]{10,60}$/.test(txn)) return; // (no link from an email: the page's own words stand)

  const IN_APP = 'Or do it in FullGrown: in Settings, press See Plus, then Manage or cancel.';
  const say = (words, retry) => { says.textContent = words; again.hidden = !retry; };
  let up = false, done = false;
  const heard = (e) => {
    const name = e && (e.name || e.type);
    if (name === 'checkout.loaded') { up = true; say('Paddle’s card form is open.', false); }
    else if (name === 'checkout.completed') { done = true; say('Done: Paddle has your new card, and FullGrown Plus carries on. You can close this page.', false); }
    else if (name === 'checkout.closed') { up = false; if (!done) say('The form is closed, and your card is as it was.', true); }
    // (Paddle couldn’t open it at all. Not a card declined: that’s said in the form, to try again there.)
    else if (name === 'checkout.error' && !up && !done) say(`Paddle couldn’t open its card form. The link may have run out, or been used already. ${IN_APP}`, true);
  };
  const failed = () => { if (!up && !done) say(`Paddle’s card form didn’t load. Check your connection, then open the link in the email again. ${IN_APP}`, false); };

  say('Opening Paddle’s card form…', false);
  const s = document.createElement('script');
  s.src = 'https://cdn.paddle.com/paddle/v2/paddle.js';
  s.async = true;
  s.onerror = failed;
  s.onload = () => {
    if (!window.Paddle) { failed(); return; }
    if (setup.sandbox) window.Paddle.Environment.set('sandbox');
    // (Light, as the app has it. Their email isn’t theirs to change here: it’s whose membership this is.)
    window.Paddle.Initialize({ token: setup.token, checkout: { settings: { displayMode: 'overlay', theme: 'light', allowLogout: false } }, eventCallback: heard });
  };
  document.head.appendChild(s);
  again.addEventListener('click', () => { say('Opening Paddle’s card form…', false); window.Paddle.Checkout.open({ transactionId: txn }); });
})();
