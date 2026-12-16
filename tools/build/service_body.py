
# ---- one page per service (inserted into build_pages.py) ----
CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
BODIES = {}
for i, v in enumerate(SERVICES):
    others = [o for o in SERVICES if o is not v]
    nxt = SERVICES[(i + 1) % len(SERVICES)]
    facts = "".join(f'<div><small>{k}</small><b>{val}</b></div>' for k, val in v["facts"])
    inc = "".join(f'<div class="si-i"><span class="si-ck">{CHECK}</span><div><b>{t}</b><p>{d}</p></div></div>' for t, d in v["inc"])
    steps = "".join(f'<article class="st"><span class="st-n">0{k + 1}</span><h3>{t}</h3><p>{d}</p></article>' for k, (t, d) in enumerate(v["steps"]))
    faq = "".join(f'<details class="fq"><summary><span class="fq-n">0{k + 1}</span><span class="fq-q">{q}</span><i class="fq-i" aria-hidden="true"></i></summary><div class="fq-a"><p>{a}</p></div></details>' for k, (q, a) in enumerate(v["faq"]))
    cards = "".join(f'''<a class="os-card" href="{o["file"]}"><figure><img src="img/{o["img"]}" alt="" loading="lazy"></figure><span class="os-ic">{ico(o["slug"])}</span><b>{o["name"]}</b><small>{o["short"]}</small><em>{o["menu"]} <i aria-hidden="true">→</i></em></a>''' for o in others)
    PAGES["svc-" + v["slug"]] = (f'{v["name"]} | Haul &amp; Home Moving Co., Denver', v["lead"])
    BODIES["svc-" + v["slug"]] = f'''<main id="top">

<!-- ============ PAGE HERO ============ -->
<section class="phx">
  <div class="wrap phx-grid">
    <div class="phx-txt">
      <nav class="crumb" aria-label="Breadcrumb" data-in><a href="index.html">Home</a><span aria-hidden="true">/</span><a href="index.html#services">Services</a><span aria-hidden="true">/</span><b>{v["name"]}</b></nav>
      <h1 class="h1 hx">{v["h1"]}</h1>
      <p class="lead" data-in>{v["lead"]}</p>
      <div class="phx-ctas" data-in>
        <a class="btn btn-o" href="#book" data-svc="{v["preset"]}">Book {v["name"].lower()}</a>
        <a class="btn btn-ghost" href="index.html#quote">Get my price in 60s</a>
      </div>
    </div>
    <figure class="phx-fig px" data-in>
      <img src="img/{v["img"]}" alt="{v["alt"]}" width="{v["iw"]}" height="{v["ih"]}">
      <span class="phx-stamp" aria-hidden="true"><svg viewBox="0 0 120 120"><defs><path id="stc" d="M60 60m-44 0a44 44 0 1 1 88 0a44 44 0 1 1-88 0"/></defs><text><textPath href="#stc">{v["stamp"]}</textPath></text></svg><b>{v["stampb"]}</b><small>{v["stamps"]}</small></span>
      <figcaption><i></i>{v["short"]}</figcaption>
    </figure>
  </div>
  <div class="wrap svc-bar" data-in>
    <div class="svc-price"><small>{"Price" if v["price"] != "Custom" else "Pricing"}</small><b>{v["price"]}</b><span>{v["per"]}</span></div>
    {facts}
  </div>
  <div class="phx-word" aria-hidden="true">{(v["name"].upper().replace(" ", "&nbsp;") + "&nbsp;·&nbsp;") * 3}</div>
</section>

<!-- ============ WHAT'S INCLUDED ============ -->
<section class="si">
  <div class="wrap si-wrap">
    <div class="si-main">
      <div class="sec-head">
        <p class="kick" data-rv><span class="dot"></span>What's included</p>
        <h2 class="h2 hx">Everything in the price. <em>Nothing on top.</em></h2>
      </div>
      <div class="si-grid">{inc}</div>
    </div>
    <aside class="si-card" data-rv>
      <span class="si-card-ic">{ico(v["slug"])}</span>
      <small>{v["name"]}</small>
      <p class="si-card-p"><b>{v["price"]}</b><span>{v["per"]}</span></p>
      <ul><li>Fixed price before we arrive</li><li>Free cancellation up to 72h</li><li>Full-value protection</li></ul>
      <a class="btn btn-o btn-big" href="#book" data-svc="{v["preset"]}">Book this move</a>
      <a class="si-call" href="tel:+17205550186">or call (720) 555-0186</a>
    </aside>
  </div>
</section>

<!-- ============ HOW IT GOES ============ -->
<section class="stp">
  <div class="wrap">
    <div class="sec-head split light">
      <div>
        <p class="kick" data-rv><span class="dot"></span>How it goes</p>
        <h2 class="h2 hx">Four steps. <em>No surprises.</em></h2>
      </div>
      <p class="sub" data-rv>You always know who's coming, when they arrive and what it costs.</p>
    </div>
    <div class="st-grid">
      <div class="st-line" aria-hidden="true"><i></i></div>
      {steps}
    </div>
    <div class="sec-ctas center" data-rv>
      <a class="btn btn-o" href="#book" data-svc="{v["preset"]}">Pick my date</a>
      <a class="lnk light" href="index.html#day">See a full moving day <span aria-hidden="true">→</span></a>
    </div>
  </div>
</section>

<!-- ============ QUESTIONS ============ -->
<section class="sfq">
  <div class="wrap sfq-grid">
    <div class="sfq-side">
      <p class="kick" data-rv><span class="dot"></span>Questions</p>
      <h2 class="h2 hx">Asked <em>every week.</em></h2>
      <p class="sub" data-rv>Something else on your mind? A real person answers, 7am to 8pm.</p>
      <div class="sec-ctas" data-rv>
        <a class="btn btn-dark" href="contact.html">Ask us anything</a>
        <a class="lnk" href="index.html#faq">All FAQs <span aria-hidden="true">→</span></a>
      </div>
    </div>
    <div class="faq-list sfq-list" id="faqList">{faq}</div>
  </div>
</section>

<!-- ============ OTHER SERVICES ============ -->
<section class="os">
  <div class="wrap">
    <div class="sec-head split">
      <div>
        <p class="kick" data-rv><span class="dot"></span>Need more than one?</p>
        <h2 class="h2 hx">Mix and match. <em>One crew.</em></h2>
      </div>
      <a class="lnk" href="{nxt["file"]}" data-rv>Next: {nxt["name"]} <span aria-hidden="true">→</span></a>
    </div>
    <div class="os-grid">{cards}</div>
  </div>
</section>

</main>
'''
