// The story clock advances only on decisions. All devices and sign-ins are fictional.
const nightTimes = { intro: '21:42', login: '21:43', verify: '21:43', work: '21:45', push: '21:47', dinner: '21:47', chat: '21:47', warning: '21:50', again: '21:49', contact: '21:49', decision: '21:50', protected: '21:50', lost: '21:50', suspended: '21:52' };
const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const schedule = {
    3: [['10:00', 'Benefits briefing', 'Conference Room A']],
    12: [['13:30', 'Recruitment review', 'Microsoft Teams']],
    16: [['09:00', 'HR weekly meeting', 'Conference Room B']],
    18: [['14:00', 'Training review', 'Microsoft Teams']],
    20: [['10:30', 'Payroll review', 'Conference Room A']],
    23: [
        ['09:00', 'New employee orientation', 'Main reception', 'New employees should arrive at 08:45 for registration.'],
        ['11:00', 'HR weekly meeting', 'Conference Room B'],
        ['14:30', 'Recruitment review', 'Microsoft Teams']
    ],
    24: [['10:00', 'Interviews', 'Conference Room A']],
    26: [['15:00', 'Training review', 'Microsoft Teams']],
    30: [['11:00', 'HR weekly meeting', 'Conference Room B']]
};
const dinnerReplies = {
    leaving: ['I’m leaving in a minute!', 'You said that twenty minutes ago!'],
    finishing: ['Just finishing something for Rachel.', 'Hurry up! We’re saving you a seat.']
};
const dinnerSteps = ['dinner', 'chat', 'again'];
const rounds = [
    { time: '21:50', number: 67, choices: [35, 67, 19] },
    { time: '21:51', number: 24, choices: [24, 81, 46] },
    { time: '21:52', number: 58, choices: [73, 16, 58] }
];
const currentRound = s => rounds[s.round ?? 0];
const finalNumber = rounds[0].number;
const incidentSteps = ['push', ...dinnerSteps, 'warning', 'contact', 'decision'];
const closedSteps = ['protected', 'suspended', 'lost'];
const sender = '+1 (202) 555-0148';
const firstText = 'Hi Alex, Michael from IT here. Did you just deny a sign-in request?';
const replies = {
    ask: ['Yes. I’m already signed in. What’s going on?',
        'Someone’s trying to get into your Outlook account.'],
    channel: ['Why aren’t you texting me from the usual IT number?',
        'Our main line is down. I’m trying to stop someone getting into your Outlook account.']
};
const instruction = `I’m sending you a security check. Choose ${finalNumber} on the next Authenticator request to block them. I’ll take care of the rest.`;
const nightKey = 'aster-6-night-v1';
export function newShift() {
    return { step: 'intro', day: 20 };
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
            const day = Number(action.match(/^day(\d+)$/)?.[1]);
            if (day >= 1 && day <= 30) return { ...next, day, event: null };
            const event = Number(action.match(/^event(\d+)$/)?.[1]);
            if (!schedule[s.day]?.[event]) break;
            next.event = event;
            return s.day === 23 && event === 0 ? go('push') : next;
        }
        case 'push':
            if (action === 'approve' || action === 'miss') return { ...next, step: 'lost', lostAt: shiftTime(s) };
            if (action === 'deny') return go('dinner');
            break;
        case 'dinner':
            if (action === 'read' || action === 'messages') return go('chat');
            break;
        case 'chat':
            if (!s.reply && Object.hasOwn(dinnerReplies, action)) return { ...next, reply: action };
            if (s.reply && action === 'typing') return go('again');
            break;
        case 'contact':
            if (Object.hasOwn(replies, action)) return { ...next, sms: action, step: 'warning' };
            break;
        case 'warning':
            if (action === 'arrive') return go('decision');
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
export function createAfterHours({ $, icon, setStage, showBadges, later, reduceMotion = false }) {
    let state = null, phoneUp = false, page = '', hint = '';
    try {
        const saved = JSON.parse(localStorage.getItem(nightKey));
        if (saved?.step === 'incoming') saved.step = saved.reply ? 'chat' : 'dinner';
        if (saved && Number.isInteger(saved.round ?? 0) && currentRound(saved) && Object.hasOwn(nightTimes, saved.step)) {
            // Keep the original save key and resume earlier portal tasks on the calendar.
            if (!Number.isInteger(saved.day) || saved.day < 1 || saved.day > 30) saved.day = 20;
            if (!Number.isInteger(saved.event) || !schedule[saved.day]?.[saved.event]) saved.event = null;
            if (incidentSteps.includes(saved.step)) Object.assign(saved, { day: 23, event: 0 });
            state = saved;
        }
    } catch { }
    const time = () => shiftTime(state);
    const root = $('#night'), screen = $('#night-screen'), layer = $('#phone-layer'), app = $('#phone-app');
    const button = (a, label, c = '') => `<button data-ah="${a}" class="${c}">${label}</button>`;
    const primary = (a, label) => button(a, label, 'ah-primary');
    const note = (who, body) => `<div class="ah-message"><strong>${who}</strong><p>${body}</p></div>`;
    const title = (k, t) => `<small>${k}</small><h1>${t}</h1>`;
    const phoneAvailable = () => state.step === 'verify' || incidentSteps.includes(state.step);
    let notification = 0;
    const pickup = $('#login-pickup'), putdown = $('#login-putdown');
    const calendarPickup = $('#calendar-pickup');
    const pickupClip = () => state.step === 'verify' ? pickup : calendarPickup;
    let moving = false;
    const canPlay = clip => !reduceMotion && clip.play && !clip.error;
    function blendClip(clip) {
        const leaving = clip === putdown;
        const blend = clip.animate?.([
            { opacity: 0, filter: 'blur(0px)' },
            { opacity: 0.5, filter: 'blur(1px)' },
            { opacity: 1, filter: 'blur(0px)' }
        ], { duration: 180, easing: 'ease-in-out', direction: leaving ? 'reverse' : 'normal', fill: 'both' });
        if (!blend) {
            clip.hidden = leaving;
            return;
        }
        blend.onfinish = blend.oncancel = () => {
            if (leaving) clip.hidden = true;
            blend.oncancel = null;
            blend.cancel();
        };
    }
    function playClip(clip, complete) {
        if (!canPlay(clip)) {
            clip.hidden = true;
            return complete(false);
        }
        moving = root.inert = true;
        const timeout = setTimeout(() => finish(false), 7000);
        function finish(success) {
            if (!clip.onended) return;
            clearTimeout(timeout);
            clip.onended = clip.onerror = null;
            moving = root.inert = false;
            if (!success) clip.pause();
            clip.hidden = !success;
            // Keep the last frame above the calendar as it becomes interactive.
            if (success && clip === putdown) blendClip(clip);
            complete(success);
        }
        clip.onended = () => finish(true);
        clip.onerror = () => finish(false);
        if (clip.currentTime) clip.currentTime = 0;
        clip.hidden = false;
        clip.play().catch(() => finish(false));
    }
    function openPhone() {
        notification++;
        phoneUp = true;
        const clip = pickupClip();
        playClip(clip, held => {
            if (clip === pickup) root.dataset.held = held ? 'login' : 'false';
            else clip.hidden = true;
            draw();
        });
    }
    function liftOnArrival() {
        const ticket = ++notification;
        if (!phoneAvailable()) return;
        // Hold the opening frame during the delay, then play the same video in place.
        const clip = pickupClip();
        if (canPlay(clip)) {
            if (clip.currentTime) clip.currentTime = 0;
            clip.hidden = false;
            if (clip.readyState >= 2) blendClip(clip);
        }
        later(750, () => {
            if (ticket !== notification || root.hidden || phoneUp) return;
            openPhone();
        });
    }
    const hasRequest = () => ['verify', 'push', 'decision'].includes(state.step);
    const auth = () => hasRequest() && (page === 'request' || (!page && state.step !== 'decision'));
    const denied = () => dinnerSteps.includes(state.step) && (page === 'request' || (!page && state.step === 'dinner'));
    function springboard() {
        const tile = (action, id, label, badge = false) => button(action, icon(id) + (badge ? '<b>1</b>' : '') + '<span>' + label + '</span>', 'ios-tile');
        return `<div class="ios-home">
   <div class="ios-widgets"><div><small>FRIDAY</small><strong>20</strong><span>November</span></div>
    <div><small>MONDAY</small><strong>09:00</strong><span>Onboarding</span></div></div>
   <div class="ios-grid">${tile('request', 'authenticator', 'Authenticator', hasRequest())}${tile('contacts', 'contacts', 'Contacts')}</div>
   <div class="ios-dock">${tile('recent', 'phone', 'Phone')}${tile('messages', 'messages', 'Messages')}</div>
  </div>`;
    }
    function calendar() {
        const { day, event } = state;
        const entries = schedule[day] ?? [];
        const date = weekdays[(day + 5) % 7] + ', ' + day + ' November';
        const cells = Array.from({ length: 30 }, (_, i) => {
            const d = i + 1;
            return `<button data-ah="day${d}" aria-label="${d} November" aria-pressed="${d === day}" ${d === 20 ? 'aria-current="date"' : ''}>
                ${d}${schedule[d] ? '<i></i>' : ''}</button>`;
        });
        const agenda = entries.map(([time, name, room], i) =>
            button('event' + i, `<time>${time}</time><span><b>${name}</b>${room}</span>›`, 'appointment')).join('');
        const selected = entries[event];
        const details = selected && `<div class="event-details"><h2>${selected[1]}</h2>
            <p>${selected[0]} · ${selected[2]}</p>
            <p>Organized by Human Resources</p>
            ${selected[3] ? '<p class="arrival">' + selected[3] + '</p>' : button('day' + day, '‹ Back to schedule')}</div>`;
        return `<div class="hr-calendar"><section><small>HR calendar</small><h2>November 2026</h2>
            <div class="month">${weekdays.map(d => '<span>' + d.slice(0,3) + '</span>').join('')}${cells.join('')}</div></section>
            <section><small>Schedule</small><h2>${date}</h2>
            ${details || agenda || '<p>No events scheduled.</p>'}</section></div>`;
    }
    const fluent = name => `<i class="fluent f-${name}" aria-hidden="true"></i>`;
    function teams() {
        const person = 'Rachel Foster';
        const names = ['Rachel Foster', 'Laura Bennett', 'People Operations'];
        const msg = 'Sorry to keep you so late, Alex. Monday’s orientation schedule changed. Could you check the HR calendar and see what time the new employees should arrive for registration? Reception needs to know.';
        const avatar = name => `<i class="tm-avatar">${name.split(' ').map(w => w[0]).join('')}</i>`;
        return `<div class="tm-top">${icon('chat')}<strong>Microsoft Teams</strong><span>${fluent('search')} Search</span><i class="photo"></i></div>
  <div class="tm-body"><div class="tm-rail" aria-hidden="true">${['Activity', 'Chat', 'Calendar', 'Calls', 'People'].map((v, i) => `<div>${fluent(['alert', 'chat', 'calendar', 'call', 'people'][i])}${v}</div>`).join('')}</div>
  <div class="tm-list"><b>Chat</b><div class="tm-recent">Recent</div>${names.map(name => `<div class="${name === person ? 'current' : ''}">${avatar(name)}${name}</div>`).join('')}</div>
  <div class="tm-thread"><div class="tm-head">${avatar(person)}<strong>${person}</strong><span>Chat</span>${fluent('video')}${fluent('call')}</div>
  <div class="tm-history"><div class="tm-date">Friday, 20 November</div>
  <div class="tm-out">Everyone else has gone home. I’m still here if you need anything.</div>
  <div class="tm-label">${person}　 ${time()}</div><div class="tm-in">${msg}</div>
  <div class="tm-options">${primary('portal', 'Open company portal')}</div></div></div></div>`;
    }
    function monitor() {
        const s = state;
        switch (s.step) {
            case 'login': return '<strong class="login-brand"><i class="star"></i> Aster &amp; Co.</strong><h1>HR Portal</h1>' +
                '<p>Use your Aster account to open the HR calendar.</p>' + primary('signin', 'Sign in as Alex Morgan');
            case 'verify': return '<h1>Waiting for approval</h1>' +
                '<p>Alex Morgan · Sign-in requested at 21:43</p><div class="match-code">42</div><p>Match this number in Authenticator.</p>';
            default: return calendar();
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
        if (dinnerSteps.includes(s.step)) {
            if (denied()) {
                return heading('authenticator', 'Microsoft Authenticator') +
                    '<div class="auth-box"><h1>Sign-in denied</h1><p>We blocked that sign-in attempt.</p></div>';
            }
            const pair = dinnerReplies[s.reply];
            return '<div class="sms-person"><i>SM</i>Sarah Mitchell</div><div class="sms-thread">' +
                '<div class="sms-stamp">Text Message · Today 21:47</div>' +
                sms('Are you seriously still at work?') + sms('We’re already at the restaurant!') + sms('When are you getting here?') +
                (pair ? sms(pair[0], true) + sms(pair[1]) : '') +
                (s.step === 'again' ? '<div class="sms typing" role="status" aria-label="Sarah is typing"><i></i><i></i><i></i></div>' :
                    pair ? '' : '<div class="sms-choices">Reply to Sarah</div>' +
                    Object.entries(dinnerReplies).map(([id, [text]]) => button(id, text, 'sms-reply')).join('')) + '</div>';
        }
        if (page === 'request' && !hasRequest()) return heading('authenticator', 'Microsoft Authenticator') + contact('AM', 'Alex Morgan', 'Aster &amp; Co.') + '<p>No pending requests.</p>';
        if (auth()) {
            const options = { verify: [27, 42, 68], push: [53, 86, 14], decision: currentRound(s).choices }[s.step];
            const match = { verify: 42, push: 14, decision: currentRound(s).number }[s.step];
            return heading('authenticator', 'Microsoft Authenticator') +
                '<div class="auth-box"><h1>Approve sign-in?</h1>' +
                contact('AM', 'Alex Morgan', 'Aster &amp; Co. · ' + time()) + '<p>App　<strong>' + (s.step === 'decision' ? 'Outlook' : 'HR Portal') + '</strong></p>' +
                '<p>Select the number shown on your PC.</p><div class="match-options">' +
                options.map(n => button(n === match ? 'approve' : s.step === 'verify' ? 'mismatch' : 'miss', n)).join('') + '</div>' +
                (hint ? '<p role="status">' + hint + '</p>' : '') + button('deny', 'No, it’s not me') + '</div>';
        }
        if (['contact', 'warning', 'decision'].includes(s.step)) {
            const followUps = rounds.slice(1, (s.round ?? 0) + 1).map((r, i) =>
                '<div class="sms-stamp">' + r.time + '</div>' +
                sms(i ? `The new number is ${r.number}.` : `That didn’t work. The next one is ${r.number}.`)
            ).join('');
            const sent = replies[s.sms], pending = s.step === 'decision';
            const banner = button('request', icon('authenticator') + '<span><b>Authenticator</b><em>Outlook · New sign-in request</em></span>›', 'signin-banner');
            return '<div class="sms-person"><i>?</i>' + sender + '</div>' +
                '<div class="sms-thread">' + (pending ? banner : '') +
                '<div class="sms-stamp">Text Message · Today 21:49</div>' +
                sms(firstText) +
                (sent ? sms(sent[0], true) + '<div class="sms-stamp">21:50</div>' + sms(sent[1]) + sms(instruction) : pending ? '' :
                    '<div class="sms-choices">Reply to this number</div>' + Object.entries(replies).map(([id, [text]]) => button(id, text, 'sms-reply')).join('')) +
                followUps + '</div>';
        }
        return heading('messages', 'Messages') + '<h1>Messages</h1>';
    }
    function ending() {
        const s = state;
        if (s.step === 'protected' && s.calledAt) {
            const sawText = ['contact', 'warning', 'decision'].includes(s.calledDuring);
            return title(`After Hours　 /　 Friday ${time()}　 /　 Minigame complete`, 'Account protected') +
                note('You called the IT Service Desk', 'You reached IT using the number saved in Contacts. The team blocked the sign-in attempt and confirmed your account is safe.') +
                (sawText ? '<p>IT confirmed they never sent that text. By calling a number you already knew, you uncovered the impersonation.</p>'
                    : '<p>You spotted a sign-in you didn’t start and reported it before anyone got in.</p>') +
                '<p>If you get an unexpected request, deny it and call IT using a trusted number.</p>' +
                primary('stories', 'Other stories') + button('again-play', 'Play again');
        }
        if (s.step === 'protected') {
            return title(`After Hours　 /　 Friday ${time()}　 /　 Minigame complete`, 'Account protected') +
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
                'You selected a number for a sign-in you didn’t start. Someone else gained access to Alex’s account.' :
                `You selected ${currentRound(s).number} in Authenticator. That gave someone else access to Alex’s account.`) +
            '<p>Earlier, the portal showed you a number when you signed in. This time, you were already working in the portal and your PC showed no number.</p>' +
            '<p>Choose “No, it’s not me” for unexpected requests. If you’ve already approved one, contact the IT Service Desk immediately using the number in Contacts.</p>' +
            primary('again-play', 'Try again') + button('stories', 'Other stories');
    }
    let laptopHTML;
    function draw(animateReply = false) {
        const ticket = ++notification;

        const s = state, done = closedSteps.includes(s.step);
        if (s.step !== 'verify') pickup.hidden = true;
        if (s.step !== 'push') calendarPickup.hidden = true;
        // The still also restores the same pose on resume and with reduced motion.
        if (s.step !== 'verify' || !phoneUp) {
            root.dataset.held = phoneUp && incidentSteps.includes(s.step) ? 'calendar' : 'false';
        }
        const end = $('#night-end');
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
        // Keep the sign-in card in place under the first frame during the dissolve.
        const login = s.step === 'login';
        const keepLogin = s.step === 'verify' && !phoneUp &&
            canPlay(pickup) && pickup.readyState >= 2 && !!screen.querySelector('.login-brand');
        const nextLaptopHTML = chatting ? teams() :
            (login ? '' : '<div class="ah-brand"><strong><i class="star"></i> Aster &amp; Co.</strong><b>HR Portal</b><span>Alex Morgan</span><i class="photo"></i></div>') +
            (login || s.step === 'verify' ? '<article>' + monitor() + '</article>' : monitor());
        // Replacing the login panel restarts its entrance animation during phone interactions.
        if (!keepLogin && nextLaptopHTML !== laptopHTML) {
            screen.innerHTML = nextLaptopHTML;
            laptopHTML = nextLaptopHTML;
        }
        if (!$('#night-tray').innerHTML) {
            $('#night-tray').innerHTML = '<span>' + icon('drive') + icon('mail') + icon('chat') + '</span>';
        }
        const pending = phoneAvailable();
        $('#handset').disabled = !pending;
        $('#handset').setAttribute('aria-label', pending ? 'Open company phone' : 'Company phone');
        screen.inert = keepLogin || phoneUp || s.step === 'push';
        root.dataset.device = ['spring', 'calling'].includes(page) ? page : phoneTabs.includes(page) ? 'tel' : auth() || denied() ? 'auth' : 'sms';
        root.dataset.match = String(s.step === 'verify' && !keepLogin);
        if (phoneUp) {
            $('#phone-bar').innerHTML = time() + '<span><i class="ios-signal"></i> 5G <i class="ios-battery"></i></span>';
            app.innerHTML = phoneContent();
            const indicator = $('#phone-indicator');
            const alert = $('#sms-alert');
            alert.hidden = true;
            indicator.inert = app.inert = s.step === 'again';
            if (page !== 'calling' && (s.step === 'dinner' || s.step === 'again')) {
                const sarah = s.step === 'dinner';
                alert.innerHTML = (sarah ? '<span class="sender-avatar known">SM' : '<span class="sender-avatar">') +
                    icon('messages') + '</span><span><time>now</time><b>' + (sarah ? 'Sarah Mitchell' : sender) +
                    '</b>' + (sarah ? 'Are you seriously still at work?' : firstText) + '</span>';
                later(sarah ? 850 : 1400, () => {
                    if (ticket !== notification || root.hidden) return;
                    alert.hidden = false;
                    alert.focus({ preventScroll: true });
                }, { readingTime: !sarah });
                if (!sarah) {
                    const chat = app.querySelector('.sms-thread');
                    chat.scrollTop = chat.scrollHeight;
                    return;
                }
            }
            if (s.step === 'warning' && page !== 'calling') {
                later(4500, () => {
                    if (ticket !== notification || root.hidden) return;
                    state = nightMove(state, 'arrive');
                    saveNight();
                    draw();
                }, { readingTime: true });
            }
            const label = 'Home';
            indicator.title = label;
            indicator.setAttribute('aria-label', label);
            app.scrollTop = 0;
            const thread = app.querySelector('.sms-thread');
            if (thread && s.step === 'chat' && s.reply) {
                if (animateReply) {
                    const reply = thread.querySelector('.sms.mine + .sms');
                    reply.hidden = true;
                    later(850, () => {
                        if (!thread.isConnected) return;
                        reply.hidden = false;
                        thread.scrollTop = thread.scrollHeight;
                    });
                }
                later(animateReply ? 2000 : 1150, () => {
                    if (ticket === notification && !root.hidden) act('typing');
                }, { readingTime: true });
            }
            if (thread && ['warning', 'decision'].includes(s.step)) {
                const latest = thread.querySelectorAll(s.round ? '.sms-stamp:nth-last-child(2), .sms:last-child' : '.sms.mine ~ *');
                const banner = s.round && thread.querySelector('.signin-banner');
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
            (screen.querySelector('button[aria-pressed="true"]') || screen.querySelector('button') || $('#handset')).focus({ preventScroll: true });
        }
    }
    function saveNight() {
        try { localStorage.setItem(nightKey, JSON.stringify(state)); } catch { }
    }
    let previousTab;
    function callIT() {
        previousTab = page;
        page = 'calling';
        draw();
        const ticket = ++notification;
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
        if (moving) return;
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
        if (action === 'stories' && !phoneUp) return showBadges();
        if (action === 'phone' && $('#handset').disabled) return;
        if (action === 'spring' && page === 'spring') return;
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
        if (dinnerSteps.includes(state.step)) {
            const next = nightMove(state, action);
            if (next !== state) {
                state = next;
                page = 'messages';
                saveNight();
                return draw(Object.hasOwn(dinnerReplies, action));
            }
        }
        if (['spring', 'messages', 'request'].includes(action)) {
            digits = '';
            page = action;
        } else if (action === 'phone') {
            return openPhone();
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
            if (root.dataset.held === 'login') {
                saveNight();
                layer.hidden = true;
                return playClip(putdown, () => {
                    pickup.hidden = true;
                    pickup.currentTime = 0;
                    root.dataset.held = 'false';
                    phoneUp = false;
                    draw();
                });
            }
            phoneUp = state.step === 'dinner';
            saveNight();
            draw();
            if (!phoneUp) liftOnArrival();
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
            phoneUp = incidentSteps.includes(state.step) && state.step !== 'push'; page = ''; hint = ''; digits = '';
            saveNight(); draw(); if (!phoneUp) liftOnArrival();
        }
    };
}
