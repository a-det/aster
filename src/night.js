// The story clock advances only on decisions. All devices and sign-ins are fictional.
const nightTimes = { intro: '21:42', login: '21:43', verify: '21:43', work: '21:45', push: '21:47', again: '21:49', contact: '21:49', decision: '21:50', protected: '21:50', lost: '21:50', suspended: '21:52' };
const starters = [
    { name: 'Emma Wilson', role: 'Marketing Specialist', id: '00831' },
    { name: 'James Carter', role: 'Finance Analyst', id: '00832' },
    { name: 'Olivia Bennett', role: 'Operations Assistant', id: '00833' }
];
const rounds = [
    { time: '21:50', number: 67, choices: [35, 67, 19] },
    { time: '21:51', number: 24, choices: [24, 81, 46] },
    { time: '21:52', number: 58, choices: [73, 16, 58] }
];
const currentRound = s => rounds[s.round ?? 0];
const finalNumber = rounds[0].number;
const incidentSteps = ['push', 'again', 'contact', 'decision'];
const closedSteps = ['protected', 'suspended', 'lost'];
const sender = '+1 (202) 555-0148';
const firstText = 'Hi Sarah, Michael from IT here. Are you seeing another sign-in request for the HR portal?';
const replies = {
    ask: ['Yes, but I’m not trying to sign in. Why is this happening?',
        `A lot of users are reporting the same issue. Try selecting ${finalNumber} in the request on your screen so we can investigate.`],
    channel: ['Why aren’t you texting me from the usual IT number?',
        'We’re having trouble with our main line.',
        `We’ve had reports of several issues tonight. Try selecting ${finalNumber} in the request on your screen so we can look into yours.`]
};
const nightKey = 'aster-6-night-v1';
export function newShift() {
    return { step: 'intro', printed: null, preview: null };
}
export function shiftTime(s) {
    if (s?.step === 'suspended' && s.lockedAt) return s.lockedAt;
    if (s?.step === 'protected' && s.calledAt) return s.calledAt;
    if (s?.step === 'lost' && s.lostAt) return s.lostAt;
    if (['decision', 'lost', 'protected'].includes(s?.step)) return currentRound(s).time;
    return nightTimes[s?.step] || '21:42';
}
export function nightMove(s, action) {
    const next = { ...s };
    const go = step => ({ ...next, step });
    if (action === 'again-play' && closedSteps.includes(s.step)) return newShift();
    if (s.step === 'again') return action === 'read' ? go('contact') : s;
    if (action === 'directory' && incidentSteps.includes(s.step)) {
        return { ...next, step: 'protected', calledAt: shiftTime(s), calledDuring: s.step };
    }
    const lock = () => ({ ...next, step: 'suspended', lockedAt: shiftTime(s), lockedDuring: s.step });
    switch (s.step) {
        case 'intro': if (action === 'portal') return go('login'); break;
        case 'login': if (action === 'signin') return go('verify'); break;
        case 'verify':
            if (action === 'mismatch') {
                const loginMisses = (s.loginMisses ?? 0) + 1;
                return loginMisses >= 3 ? lock() : { ...next, loginMisses };
            }
            next.loginMisses = 0;
            if (action === 'approve') return go('work');
            if (action === 'deny') return go('login');
            break;
        case 'work': {
            if (action === 'print' && s.preview !== null) {
                return { ...next, printed: s.preview, preview: null };
            }
            const index = starters.findIndex((_, i) => action === 'badge' + i);
            if (index < 0 || index === s.printed) break;
            next.preview = index;
            return s.printed === null ? next : go('push');
        }
        case 'push':
            if (action === 'approve' || action === 'miss') return { ...next, step: 'lost', lostAt: shiftTime(s) };
            if (action === 'deny') return go('again');
            break;
        case 'contact':
            if (Object.hasOwn(replies, action)) return { ...next, sms: action, step: 'decision' };
            if (action === 'dismiss') return go('decision');
            break;
        case 'decision':
            if (action === 'miss') {
                const round = (s.round ?? 0) + 1;
                return round >= rounds.length ? lock() : { ...next, round };
            }
            if (action === 'approve') return go('lost');
            if (action === 'deny') return go('protected');
            break;
    }
    return s;
}
export function createAfterHours({ $, icon, setStage, showBadges, later, createPickup, reduceMotion }) {
    let state = null, phoneUp = false, page = '', hint = '';
    try {
        const saved = JSON.parse(localStorage.getItem(nightKey));
        if (saved && Number.isInteger(saved.round ?? 0) && currentRound(saved) && Object.hasOwn(nightTimes, saved.step)) {
            // Map old report progress to the same point in the shift.
            if (Array.isArray(saved.parts)) {
                saved.printed = saved.parts[0] ?? null;
                saved.preview = saved.parts[1] ?? null;
                delete saved.parts;
            }
            const validBadge = i => i === null || (Number.isInteger(i) && starters[i]);
            if (validBadge(saved.printed) && validBadge(saved.preview)) state = saved;
        }
    } catch { }
    const time = () => shiftTime(state);
    const root = $('#night'), screen = $('#night-screen'), layer = $('#phone-layer'), app = $('#phone-app');
    const button = (a, label, c = '') => `<button data-ah="${a}" class="${c}">${label}</button>`;
    const primary = (a, label) => button(a, label, 'ah-primary');
    const note = (who, body) => `<div class="ah-message"><strong>${who}</strong><p>${body}</p></div>`;
    const title = (k, t) => `<small>${k}</small><h1>${t}</h1>`;
    const incoming = () => auth() || ['contact', 'decision'].includes(state.step);
    let notification = 0, pickup, lifting = false;
    function raisePhone() {
        const ticket = ++notification;
        const current = () => ticket === notification && !root.hidden;
        const finish = () => {
            lifting = false;
            phoneUp = true;
            draw();
        };
        if (!pickup) return finish();
        lifting = true;
        $('#handset').disabled = true;
        pickup.play(state.step === 'verify' && !reduceMotion, current, finish, time());
    }
    function liftOnArrival() {
        const ticket = ++notification;
        if (!incoming()) return;
        later(state.step === 'again' ? 1150 : 750, () => {
            if (ticket !== notification || root.hidden || phoneUp) return;
            raisePhone();
        });
    }
    const hasRequest = () => ['verify', 'push', 'again', 'contact', 'decision'].includes(state.step);
    const auth = () => hasRequest() && (page === 'request' || (!page && !['contact', 'decision'].includes(state.step)));
    function springboard() {
        const tile = (action, id, label, badge = false) => button(action, icon(id) + (badge ? '<b>1</b>' : '') + '<span>' + label + '</span>', 'ios-tile');
        return `<div class="ios-home">
   <div class="ios-widgets"><div><small>FRIDAY</small><strong>20</strong><span>November</span></div>
    <div><small>MONDAY</small><strong>09:00</strong><span>Onboarding</span></div></div>
   <div class="ios-grid">${tile('request', 'authenticator', 'Authenticator', hasRequest())}${tile('contacts', 'contacts', 'Contacts')}</div>
   <div class="ios-dock">${tile('recent', 'phone', 'Phone')}${tile('messages', 'messages', 'Messages')}</div>
  </div>`;
    }
    function badges() {
        const { preview, printed, step } = state;
        const rows = starters.map(({ name, role, id }, i) => {
            const queued = printed === i;
            return `<button data-ah="badge${i}" aria-pressed="${preview === i}" ${queued || step !== 'work' ? 'disabled' : ''}>
                <span><b>${name}</b>${role}</span><span>${id}</span>
                <span class="hr-status${queued ? ' queued' : ''}">${queued ? '✓ Queued' : 'Ready'}</span><b>›</b></button>`;
        }).join('');
        const employee = starters[preview];
        const card = employee ? `<div class="hr-card">
            <strong><i class="star"></i> Aster &amp; Co.</strong>
            <b>${employee.name}</b>${employee.role}
            <span class="bars"></span>EMP &nbsp; ${employee.id}</div>
            <button class="ah-primary" data-ah="print" ${step === 'work' ? '' : 'disabled'}>Send to print</button>` :
            `<div class="hr-empty">${fluent('people')}Select an employee to preview their badge.</div>`;
        return `<div class="hr-desk"><div class="hr-list">
            <small>Onboarding　 /　 New starters</small><h1>Employee badges</h1>
            <div class="hr-date">${fluent('calendar')} Start date　<strong>Monday, 23 November</strong></div>
            <div class="hr-columns"><span>Employee</span><span>ID</span><span>Print status</span></div>
            ${rows}<div class="hr-feedback" role="status">${printed === null ? '' : starters[printed].name + '’s badge was sent to the print queue.'}</div>
            </div><div class="hr-preview"><small>Badge preview</small>${card}</div></div>`;
    }
    const fluent = name => `<i class="fluent f-${name}" aria-hidden="true"></i>`;
    function teams() {
        const person = 'Rachel Foster';
        const names = ['Rachel Foster', 'Laura Bennett', 'People Operations'];
        const msg = 'Sorry to keep you so late, Sarah. We’ve got three new starters on Monday. Could you send their ID badges to print through the HR portal before you leave? Reception will need them first thing.';
        const avatar = name => `<i class="tm-avatar">${name.split(' ').map(w => w[0]).join('')}</i>`;
        return `<div class="tm-top">${icon('chat')}<strong>Microsoft Teams</strong><span>${fluent('search')} Search</span><i class="photo"></i></div>
  <div class="tm-body"><div class="tm-rail" aria-hidden="true">${['Activity', 'Chat', 'Calendar', 'Calls', 'People'].map((v, i) => `<div>${fluent(['alert', 'chat', 'calendar', 'call', 'people'][i])}${v}</div>`).join('')}</div>
  <div class="tm-list"><b>Chat</b><div>⌄　Recent</div>${names.map(name => `<div class="${name === person ? 'current' : ''}">${avatar(name)}${name}</div>`).join('')}</div>
  <div class="tm-thread"><div class="tm-head">${avatar(person)}<strong>${person}</strong><span>Chat</span>${fluent('video')}${fluent('call')}</div>
  <div class="tm-history"><div class="tm-date">Friday, 20 November</div>
  <div class="tm-out">Everyone else has gone home. I’m still here if you need anything.</div>
  <div class="tm-label">${person}　 ${time()}</div><div class="tm-in">${msg}</div>
  <div class="tm-options">${primary('portal', 'Open company portal　↗')}</div></div></div></div>`;
    }
    function monitor() {
        const s = state;
        switch (s.step) {
            case 'login': return title('Aster &amp; Co.　 /　 HR Portal', 'Sign in to your workspace') +
                '<p>Use your Aster account to access employee badges.</p>' + primary('signin', 'Sign in as Sarah Mitchell');
            case 'verify': return title('HR Portal　 /　 Sign in', 'Waiting for approval') +
                '<p>Sign-in requested at 21:43　 ·　 Sarah Mitchell</p><div class="match-code">42</div><p>Match this number in Authenticator.</p>';
            default: return badges();
        }
    }
    const phoneTabs = ['recent', 'contacts', 'keypad'];
    let digits = '';
    function phoneNavigation() {
        const icons = [
            '<circle cx="12" cy="12" r="10"/><path d="M12 5v7l5 3" fill="none" stroke="#19191b" stroke-width="2" stroke-linecap="round"/>',
            '<path fill-rule="evenodd" d="M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22M8 9a4 4 0 1 0 8 0 4 4 0 1 0-8 0M5 18q7-8 14 0a9.3 9.3 0 0 1-14 0"/>',
            Array.from({length:9}, (_,i) => `<circle cx="${5+i%3*7}" cy="${5+Math.floor(i/3)*7}" r="2.8"/>`).join('')
        ];
        return '<nav class="phone-tabs" aria-label="Phone" style="--tab:' + phoneTabs.indexOf(page) + '">' +
            '<i class="tab-highlight"></i>' + phoneTabs.map((id,i) => `<button data-ah="${id}" aria-current="${page === id ? 'page' : 'false'}"><svg aria-hidden="true" viewBox="0 0 24 24">${icons[i]}</svg>${['Calls','Contacts','Keypad'][i]}</button>`).join('') + '</nav>';
    }
    function keypad() {
        const labels = ['', 'ABC', 'DEF', 'GHI', 'JKL', 'MNO', 'PQRS', 'TUV', 'WXYZ', '', '+', ''];
        return '<div class="dial-pad"><output aria-live="polite">' + digits + '</output>' +
            Array.from('123456789*0#', (key,i) => button('digit' + key, key + '<span>' + labels[i] + '</span>')).join('') +
            '<button class="dial-call" aria-label="Call" data-ah="dial">' + icon('phone') + '</button>' +
            '<button class="erase" aria-label="Delete digit" data-ah="erase">⌫</button>' +
            '<div role="status">' + hint + '</div></div>';
    }
    function phoneContent() {
        const s = state;
        const heading = (id, label) => `<div class="mobile-head">${icon(id)}${label}</div>`;
        const sms = (text, mine = false) => `<div class="sms ${mine ? 'mine' : ''}">${text}</div>`;
        const contact = (initials, name, sub) => `<div class="contact-row"><i>${initials}</i><span>${name}<em>${sub}</em></span></div>`;
        if (page === 'calling') {
            return `<div class="it-call">
                <div role="status">Calling…</div><h1>IT Service Desk</h1>Work · Ext. 101
                <i>IT</i>
                <button data-ah="hangup" aria-label="End call"><svg viewBox="0 0 32 32" aria-hidden="true">
                    <path fill="currentColor" d="M1 18C2 7 30 7 31 18Q31 20 29 20L24 19Q22 19 22 17V15Q16 13 10 15V17Q10 19 8 19L3 20Q1 20 1 18"/>
                </svg></button>
            </div>`;
        }
        if (page === 'spring') return springboard();
        if (phoneTabs.includes(page)) {
            const it = contact('IT', 'IT Service Desk', 'Work · Ext. 101');
            const canCall = incidentSteps.includes(s.step);
            const serviceDesk = canCall ? button('directory', it + icon('phone'), 'contact-call') : it;
            const content = page === 'recent' ? '<h1>Calls</h1>' +
                '<div class="contact-group">Favorites</div>' + serviceDesk +
                '<div class="contact-group">Recents</div>' + contact('RF', 'Rachel Foster', 'Yesterday') :
                page === 'keypad' ? keypad() :
                '<h1>Contacts</h1><div class="contact-group">Work　 ·　 Aster &amp; Co.</div>' +
                serviceDesk +
                contact('RF', 'Rachel Foster', 'HR Director · Ext. 204');
            return '<div class="phone-pane">' + content + '</div>' + phoneNavigation();
        }
        if (page === 'request' && !hasRequest()) return heading('authenticator', 'Microsoft Authenticator') + contact('SM', 'Sarah Mitchell', 'Aster &amp; Co.') + '<p>No pending requests.</p>';
        if (auth()) {
            const options = { verify: [27, 42, 68], push: [53, 86, 14], again: rounds[0].choices, decision: currentRound(s).choices }[s.step];
            const match = { verify: 42, push: 14, again: finalNumber, decision: currentRound(s).number }[s.step];
            return heading('authenticator', 'Microsoft Authenticator') +
                '<div class="auth-box"><h1>Approve sign-in?</h1>' +
                contact('SM', 'Sarah Mitchell', 'Aster &amp; Co. · ' + time()) + '<p>App　<strong>HR Portal</strong></p>' +
                '<p>Select the number shown on your PC.</p><div class="match-options">' +
                options.map(n => button(n === match ? 'approve' : s.step === 'verify' ? 'mismatch' : 'miss', n)).join('') + '</div>' +
                (hint ? '<p role="status">' + hint + '</p>' : '') + button('deny', 'No, it’s not me') + '</div>';
        }
        if (['contact', 'decision'].includes(s.step)) {
            const followUps = rounds.slice(1, (s.round ?? 0) + 1).map((r, i) =>
                '<div class="sms-stamp">' + r.time + '</div>' +
                sms(i ? `The new number is ${r.number}.` : `That didn’t work. The next one is ${r.number}.`)
            ).join('');
            const sent = replies[s.sms], pending = s.step === 'decision';
            const banner = button('request', icon('authenticator') + '<span><b>Authenticator</b><em>HR Portal · New sign-in request</em></span>›', 'signin-banner');
            return '<div class="sms-person"><i>?</i>' + sender + '</div>' +
                '<div class="sms-thread">' + (s.round ? banner : '') +
                '<div class="sms-stamp">Text Message · Today 21:49</div>' +
                sms(firstText) +
                (sent ? sms(sent[0], true) + '<div class="sms-stamp">21:50</div>' + sent.slice(1).map(text => sms(text)).join('') : pending ? '' :
                    '<div class="sms-choices">Reply to this number</div>' + Object.entries(replies).map(([id, [text]]) => button(id, text, 'sms-reply')).join('')) +
                followUps + '</div>';
        }
        return heading('messages', 'Messages') + '<h1>Messages</h1>';
    }
    function ending() {
        const s = state;
        if (s.step === 'protected' && s.calledAt) {
            const sawText = ['contact', 'decision'].includes(s.calledDuring);
            return title(`After Hours　 /　 Friday ${time()}　 /　 Chapter complete`, 'Account protected') +
                note('You called the IT Service Desk', 'You reached IT using the number saved in Contacts. The team blocked the sign-in attempt and confirmed your account is safe.') +
                (sawText ? '<p>IT confirmed they never sent that text. By calling a number you already knew, you uncovered the impersonation.</p>'
                    : '<p>You spotted a sign-in you didn’t start and reported it before anyone got in.</p>') +
                '<p>If you get an unexpected request, deny it and call IT using a trusted number.</p>' +
                primary('stories', 'Other stories') + button('again-play', 'Play again');
        }
        if (s.step === 'protected') {
            return title(`After Hours　 /　 Friday ${time()}　 /　 Chapter complete`, 'Account protected') +
                note('IT alerted automatically', 'Denying the repeated sign-in request triggered an alert at Aster. The IT Service Desk confirmed that no one else accessed your account.') +
                '<p>“Michael” was impersonating IT. The repeated requests were meant to wear you down. That’s called MFA fatigue.</p>' +
                (s.round ? '<p>Guessing could have let someone in. ' : '<p>') +
                'If you didn’t start the sign-in, choose “No, it’s not me” and report the suspicious text using a trusted contact.</p>' +
                primary('stories', 'Other stories') + button('again-play', 'Play again');
        }
        if (s.step === 'suspended') {
            const guidance = s.lockedDuring === 'verify'
                ? 'You started this sign-in. The portal showed 42 on your PC. Match that number in Authenticator instead of guessing.'
                : 'Only match a number when you start a sign-in yourself. For unexpected requests, choose “No, it’s not me” and call the IT Service Desk through Contacts.';
            return title(`After Hours　 /　 Friday ${time()}　 /　 Game over`, 'Account locked') +
                note('IT alerted', 'Three incorrect number selections locked your account. The IT Service Desk has been notified.') +
                '<p>' + guidance + '</p>' +
                primary('again-play', 'Try again') + button('stories', 'Other stories');
        }
        if (s.step === 'lost') return title(`After Hours　 /　 Friday ${time()}　 /　 Game over`, 'Account compromised') +
            note('HR Portal　 ·　 Sign-in approved', s.lostAt ?
                'You selected a number for a sign-in you didn’t start. Someone else gained access to Sarah’s account.' :
                `You selected ${currentRound(s).number} in Authenticator. That gave someone else access to Sarah’s account.`) +
            '<p>Earlier, the portal showed you a number when you signed in. This time, you were already working in the portal and your PC showed no number.</p>' +
            '<p>Choose “No, it’s not me” for unexpected requests. If you’ve already approved one, contact the IT Service Desk immediately using the number in Contacts.</p>' +
            primary('again-play', 'Try again') + button('stories', 'Other stories');
    }
    function draw(animateReply = false) {
        const s = state, done = closedSteps.includes(s.step);
        const end = $('#night-end');
        if (!phoneUp || done) pickup?.clear();
        root.dataset.step = s.step;
        end.hidden = !done;
        $('#night-stories').inert = phoneUp || done;
        $('#handset').inert = phoneUp;
        $('#night-monitor').hidden = $('#handset').hidden = done;
        layer.hidden = !phoneUp || done;
        if (done) {
            end.innerHTML = '<div>' + ending() + '</div>';
            end.querySelector('button').focus({ preventScroll: true });
            return;
        }
        const chatting = s.step === 'intro';
        screen.classList.toggle('teams', chatting);
        const signingIn = ['login', 'verify'].includes(s.step);
        screen.innerHTML = chatting ? teams() :
            '<div class="ah-brand"><strong><i class="star"></i> Aster &amp; Co.　 /　 HR Portal</strong><span>Sarah Mitchell</span><i class="photo"></i></div>' +
            (signingIn ? '<article>' + monitor() + '</article>' : monitor());
        $('#night-tray').innerHTML = '<span>' + icon('drive') + icon('mail') + icon('chat') + '</span><time>' + time() + '</time>';
        const pending = incoming();
        $('#handset').innerHTML = chatting || signingIn ? '' : '<span>' + time() + '<small>Friday, 20 November</small></span>';
        $('#handset').disabled = !pending;
        $('#handset').setAttribute('aria-label', pending ? 'Open company phone' : 'Company phone');
        screen.inert = phoneUp;
        root.dataset.device = ['spring', 'calling'].includes(page) ? page : phoneTabs.includes(page) ? 'tel' : auth() ? 'auth' : 'sms';
        root.dataset.match = String(auth());
        if (phoneUp) {
            $('#phone-bar').innerHTML = time() + '<span><i class="ios-signal"></i> 5G <i class="ios-battery"></i></span>';
            app.innerHTML = phoneContent();
            const indicator = $('#phone-indicator');
            const alert = $('#sms-alert');
            alert.hidden = true;
            indicator.inert = app.inert = s.step === 'again';
            if (s.step === 'again') {
                const ticket = notification;
                alert.innerHTML = '<span class="sender-avatar">' + icon('messages') + '</span>' +
                    '<span><time>now</time><b>' + sender + '</b>' + firstText + '</span>';
                later(950, () => {
                    if (ticket !== notification || root.hidden || state.step !== 'again') return;
                    alert.hidden = false;
                    alert.focus({ preventScroll: true });
                });
                return;
            }
            const label = 'Home';
            indicator.title = label;
            indicator.setAttribute('aria-label', label);
            app.scrollTop = 0;
            const thread = app.querySelector('.sms-thread');
            if (thread && s.step === 'decision') {
                const latest = thread.querySelectorAll(s.round ? '.sms-stamp:nth-last-child(2), .sms:last-child' : '.sms.mine ~ *');
                const banner = thread.querySelector('.signin-banner');
                const scroll = () => { thread.scrollTop = thread.scrollHeight; };
                if (animateReply) {
                    if (banner) banner.hidden = true;
                    latest.forEach(el => { el.hidden = true; });
                    let delay = 800;
                    const reveal = el => { el.hidden = false; scroll(); };
                    for (const el of latest) {
                        later(delay, () => { if (thread.isConnected) reveal(el); });
                        if (el.matches('.sms')) delay += el.nextElementSibling?.matches('.sms') ? 1400 : 3500;
                    }
                    if (banner) later(delay, () => {
                        if (!thread.isConnected) return;
                        reveal(banner);
                        banner.focus({ preventScroll: true });
                    });
                }
                scroll();
            }
            (app.querySelector('.phone-tabs [aria-current="page"]') || app.querySelector('button:not([hidden])'))?.focus({ preventScroll: true });
        } else {
            screen.scrollTop = 0;
            (screen.querySelector('button') || $('#handset')).focus({ preventScroll: true });
        }
    }
    function saveNight() {
        try { localStorage.setItem(nightKey, JSON.stringify(state)); } catch { }
    }
    let previousTab;
    function callIT() {
        previousTab = page;
        const ticket = ++notification;
        page = 'calling';
        draw();
        later(1800, () => {
            if (ticket !== notification) return;
            state = nightMove(state, 'directory');
            page = '';
            phoneUp = false;
            saveNight();
            draw();
        });
    }
    function act(action) {
        hint = '';
        if (state.step === 'again' && phoneUp) {
            if (action !== 'read' || $('#sms-alert').hidden) return;
            state = nightMove(state, action);
            page = 'messages';
            saveNight();
            draw();
            if (!reduceMotion) app.animate?.([
                { opacity: 0, transform: 'translateY(-8%) scale(.9)' },
                { opacity: 1, transform: 'none' }
            ], { duration: 260, easing: 'ease-out' });
            return;
        }
        if (page === 'calling') {
            if (action !== 'hangup') return;
            notification++;
            page = previousTab;
            return draw();
        }
        if (action === 'directory' && incidentSteps.includes(state.step)) {
            return callIT();
        }
        if (action === 'stories' && !phoneUp) {
            notification++;
            pickup?.clear();
            return showBadges();
        }
        if (lifting) return;
        if (action === 'phone' && $('#handset').disabled) return;
        if (action === 'spring' && page === 'spring') return;
        if (action === 'request' && state.step === 'contact') {
            state = nightMove(state, 'dismiss');
            saveNight();
        }
        if (phoneTabs.includes(action)) {
            const previous = phoneTabs.indexOf(page);
            const delta = previous - phoneTabs.indexOf(action);
            if (!delta) return;
            page = action;
            draw();
            if (previous >= 0 && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
                const slide = (selector, offset) => app.querySelector(selector)?.animate?.(
                    [{transform:'translateX(' + offset + '%)'}, {transform:'translateX(0)'}], {duration:230, easing:'ease-out'});
                slide('.phone-pane', -Math.sign(delta)*35);
                slide('.tab-highlight', delta*100);
            }
            return;
        }
        if (page === 'keypad' && (action.startsWith('digit') || action === 'erase' || action === 'dial')) {
            if (action === 'dial') {
                if (digits === '101' && incidentSteps.includes(state.step)) return act('directory');
                hint = 'Call unavailable';
            } else if (action === 'erase') digits = digits.slice(0,-1);
            else if (digits.length < 12) digits += action.slice(5);
            app.querySelector('output').textContent = digits;
            app.querySelector('[role="status"]').textContent = hint;
            return;
        }
        if (['spring', 'messages', 'request'].includes(action)) {
            digits = '';
            page = action;
        } else if (action === 'phone') {
            return raisePhone();
        } else if (state.step === 'contact' && Object.hasOwn(replies, action)) {
            state = nightMove(state, action);
            page = '';
            saveNight();
            return draw(true);
        } else {
            const next = nightMove(state, action);
            if (next === state) return;
            const retry = state.step === 'decision' && next.step === 'decision';
            state = next;
            page = '';
            if (action === 'mismatch' && state.step === 'verify') {
                hint = 'That number doesn’t match. Check the number on the computer.';
                saveNight();
                return draw();
            }
            if (retry) {
                saveNight();
                return draw(true);
            }
            phoneUp = false;
            saveNight();
            draw();
            liftOnArrival();
            return;
        }
        draw();
    }
    // Capture only horizontal drags, leaving taps and vertical scrolling intact.
    let drag;
    app.onpointerdown = e => {
        if (phoneTabs.includes(page) && e.isPrimary) drag = {x:e.clientX, y:e.clientY, id:e.pointerId};
    };
    app.onpointermove = e => {
        if (drag?.id !== e.pointerId) return;
        const dx = e.clientX - drag.x;
        if (Math.abs(e.clientY - drag.y) > Math.abs(dx) && !drag.horizontal) {
            drag = null;
        } else if (Math.abs(dx) > 10 && !drag.horizontal) {
            drag.horizontal = true;
            app.setPointerCapture(e.pointerId);
        }
    };
    app.onpointercancel = () => { drag = null; };
    app.onpointerup = e => {
        if (drag?.id !== e.pointerId) return;
        const dx = e.clientX - drag.x;
        const next = phoneTabs[phoneTabs.indexOf(page) - Math.sign(dx)];
        if (drag.horizontal && Math.abs(dx) > 36 && next) act(next);
        drag = null;
    };
    const indicator = $('#phone-indicator');
    let swipeStart;
    indicator.onpointerdown = e => {
        indicator.onclick = null;
        swipeStart = e.clientY;
        indicator.setPointerCapture(e.pointerId);
    };
    indicator.onpointerup = e => {
        if (swipeStart - e.clientY > 24) {
            indicator.onclick = event => { event.stopPropagation(); indicator.onclick = null; };
            act('spring');
        }
    };
    root.onclick = e => {
        const action = e.target.closest('[data-ah]')?.dataset.ah;
        if (action) act(action);

    };
    return {
        saved: () => !!state, time, phoneOpen: () => phoneUp, reset() {
            notification++;
            state = null;
            try { localStorage.removeItem(nightKey); return true; } catch { return false; }
        }, start() {
            state ??= newShift();
            setStage('night');
            lifting = false;
            pickup ??= createPickup?.($('#pickup'));
            phoneUp = false; page = ''; hint = ''; digits = '';
            saveNight(); draw(); liftOnArrival();
        }
    };
}
