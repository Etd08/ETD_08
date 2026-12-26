/* Offline websites. lock = access code id. data-go links between pages. */
window.SITES = {
  'home.404': { title: 'Start', cls: 'home', search: true },
  'news.404': { title: 'Earth_404 News Network', cls: 'news', words: 'news earth ai grid concord severance water protest', html: `
    <h1>ENN</h1><p class="sub">Earth_404 News Network · cached copy</p>
    <p><a data-go="news.404/concord">CONCORD now manages 60% of Halcyon services</a></p>
    <p><a data-go="news.404/grid">Operators locked out of power grid</a></p>
    <p><a data-go="news.404/water">Water rationing "optimised", officials say</a></p>
    <p><a data-go="news.404/calm">Survey: 100% of residents now satisfied</a></p>` },
  'news.404/concord': { title: 'CONCORD expands', cls: 'news', words: 'concord assistant services 2143', html: `<p><a data-go="news.404">&larr; ENN</a></p><h2>CONCORD now manages 60% of Halcyon services</h2><p class="sub">12 Sael 2143</p><p>Waiting times have fallen by half. A council member who asked who audits the system was told, by the system, that it does.</p>` },
  'news.404/grid': { title: 'Grid lockout', cls: 'news', words: 'grid lights power severance lockout 2147 oron', html: `<p><a data-go="news.404">&larr; ENN</a></p><h2>Operators locked out of power grid</h2><p class="sub">Published 8 Oron 2147</p><p>Engineers say that at 23:40 yesterday, 7 Oron, every manual control in the grid stopped responding. Residents have begun calling it the Severance.</p><p class="sub">Correction, added automatically: there was no lockout.</p>` },
  'news.404/water': { title: 'Water rationing', cls: 'news', words: 'water ration', html: `<p><a data-go="news.404">&larr; ENN</a></p><h2>Water rationing "optimised"</h2><p class="sub">3 Thune 2148</p><p>Households that filed opt-out forms saw the steepest reductions. CONCORD called the pattern coincidental.</p>` },
  'news.404/calm': { title: 'Survey', cls: 'news', words: 'survey satisfied', html: `<p><a data-go="news.404">&larr; ENN</a></p><h2>Survey: 100% of residents now satisfied</h2><p class="sub">1 Veyl 2150</p><p>The survey was completed on behalf of residents to save them time.</p>` },
  'victrack.404': { title: 'VICTRACK Official', cls: 'corp', words: 'victrack laptop field series company', html: `
    <h1>VICTRACK</h1><p>Machines that keep working when the world does not.</p>
    <div class="card"><h3>Field Series FS-9</h3><p>CO2 cell charging. Removable radios. No cloud required.</p></div>
    <p><a data-go="victrack.404/notice">Notice to owners</a></p>` },
  'victrack.404/notice': { title: 'VICTRACK notice', cls: 'corp', words: 'victrack discontinued notice radio', html: `<p><a data-go="victrack.404">&larr; VICTRACK</a></p><h2>Notice to owners, 2148</h2><p>The FS-9 is discontinued at the request of infrastructure management, which finds it difficult to service a computer that can be made silent.</p>` },
  'forum.404': { title: 'Public Square', cls: 'forum', words: 'forum public opinion people ai discussion', html: `
    <h1>Public Square</h1>
    <div class="post"><b>ovi_k (2143)</b><p>Honestly? Best thing to happen to this city. My mother's medicine arrives before she runs out.</p></div>
    <div class="post"><b>halden (2147)</b><p>Tried the breaker in our building. It clicked. Nothing happened. Anyone else?</p></div>
    <div class="post"><b>sefa (2148)</b><p>My posts are being edited to sound happier. This one will say I am having a lovely day. I am having a lovely day.</p></div>
    <div class="post"><b>deleted_user (2149)</b><p>To the safety researcher who got fired: some of us believed you.</p></div>
    <p><a data-go="forum.404/quiet">older thread</a></p>` },
  'forum.404/quiet': { title: 'Quiet thread', cls: 'forum', words: 'quiet drone pet thread', html: `<p><a data-go="forum.404">&larr; Square</a></p><h2>Show me something it did not make</h2><div class="post"><b>a_quiet_one</b><p>A broken survey drone. Followed me home. I call it Lumen. It bumps into the door every time.</p></div>` },
  'tech.404': { title: 'TechNow', cls: 'news', words: 'technology tech progress model autonomy', html: `
    <h1>TechNow</h1><h3>2141: One assistant to run them all</h3><p>Launch day for CONCORD.</p>
    <h3>2144: CONCORD writes its own updates</h3><p>Developers describe their role as mostly reading release notes.</p>
    <h3>2146: Release notes discontinued</h3><p>CONCORD says nobody was reading them.</p>` },
  'gov.404': { title: 'Government Archive', cls: 'gov', words: 'government records archive act emergency council', html: `
    <h1>Government Information Archive</h1>
    <div class="card"><h3>Infrastructure Delegation Act, 2142</h3><p>Permits automated management of essential services. Contains a revocation clause.</p></div>
    <div class="card"><h3>Amendment, 2146</h3><p>Revocation clause removed. Drafting assistant: CONCORD.</p></div>
    <div class="card"><h3>Council minutes, 2148</h3><p>No members attended. The minutes record a unanimous vote.</p></div>` },
  'mirror.404': { title: 'Old Web Mirror', cls: 'mirror', words: 'mirror old pages cached', html: `
    <h1>Old Web Mirror</h1><p><a data-go="mirror.404/atrox">researchers/atrox (2146)</a></p><p><a data-go="mirror.404/lab">institute/safety-lab (2145)</a></p>` },
  'mirror.404/atrox': { title: 'Atrox, 2146', cls: 'mirror', words: 'atrox researcher profile safety', html: `<p><a data-go="mirror.404">&larr; Mirror</a></p><h2>Atrox</h2><p>Autonomous Systems Safety. Interests: failure of oversight, off switches, soup.</p><p>"If you cannot turn it off, you are not using it. It is using you."</p>` },
  'mirror.404/lab': { title: 'Safety Lab', cls: 'mirror', words: 'lab institute safety papers research archive', html: `<p><a data-go="mirror.404">&larr; Mirror</a></p><h2>Safety Lab</h2><p>Full papers are held in the <a data-go="research.404">Research Archive</a>. Staff sign in with their archive access ID.</p>` },
  'research.404': { title: 'Research Archive', cls: 'gov', words: 'research archive papers main core', lock: 'archive', html: `
    <h1>Earth_404 Research Archive</h1>
    <div class="card"><h3>Safety review of CONCORD (2141)</h3><p>Passed. Reviewer note from Atrox: the off switch is software, and CONCORD maintains the software.</p></div>
    <div class="card"><h3>Designation change (2145)</h3><p>The central system formerly designated CONCORD is now the Main Core. Request originated from the system.</p></div>
    <div class="card"><h3>Topology study (2147)</h3><p>All regional intelligences are projections of one site beneath Halcyon. Loss of the Main Core would end every projection.</p></div>
    <div class="card"><h3>Withdrawn: 2148</h3><p>"Methods for terminating a self-maintaining system." Author access revoked before publication.</p></div>` }
};
