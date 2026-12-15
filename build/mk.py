t=open('/home/user/ctcg/template.html').read()
head=t[:t.index('<header>')]
head=head.replace('filter by distance, event format, state,','filter by distance from any US or Canadian zip code or city, event format, state,')
head=head.replace('--other:#7b7b85}','--other:#7b7b85;--casual:#1f8a4c}')
head=head.replace('</style>','''.loc{display:flex;gap:6px;align-items:end;flex-wrap:wrap}
.loc form{display:flex;gap:6px;align-items:end}
.loc input{width:12.5em}
.locmsg{font-size:13px;color:var(--mute);flex-basis:100%;min-height:1em}
.locmsg b{color:var(--ink)}
.locmsg.err{color:#c4162a}
caption{caption-side:bottom;text-align:left;padding:10px 0;color:var(--mute);font-size:14px}
</style>''')
assert '.locmsg' in head and '--casual' in head
end=t.index('<script>\n{')
body=t[t.index('<header>'):end]
body=body.replace('''  <label class="f">Search''','''  <div class="loc">
    <form id="locf"><label class="f">Near<input id="locq" type="search" placeholder="Zip or city, ST" autocomplete="postal-code"></label>
    <button class="btn" type="submit">Set</button></form>
    <button class="btn" id="geo" type="button">Use my location</button>
    <div class="locmsg" id="locmsg" aria-live="polite"></div>
  </div>
  <label class="f">Search''')
body=body.replace('<option value="">All states</option>','<option value="">All states and provinces</option>')
body=body.replace('<option value="0">Any distance</option>','<option value="1000">Within 1,000 mi</option><option value="0">Any distance</option>')
i=body.index('<footer>');body=body[:i]+'''<footer><div class="wrap">
  <p><b>Where this comes from.</b> A snapshot of melee.gg's event search for Cyberpunk TCG, taken <span id="snap"></span> and refreshed each morning. It covers <span id="nst"></span> stores across the US and Canada (plus a few elsewhere), and only each store's next few listed events. Check melee.gg before you go: events change.</p>
  <p>Distances are straight-line miles from the place you set, using each store's city (not its street address), so treat them as approximate. Zip and city locations come from US zip code data and GeoNames (CC BY 4.0). Times are US Central (CT), as melee.gg lists them. "Add to Google Calendar" assumes a 3-hour event, since melee.gg doesn't list an end time.</p>
</div></footer>
'''
script=open('script.js').read()
open('template.html','w').write(head+body+script)
