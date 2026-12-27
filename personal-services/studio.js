function createStudio() {
  // No API calls. The two demo roles share one tab-scoped store.
  const key = 'styleiq-studio-v2';
  const fresh = () => ({
    settings: {},
    jobs: [],
    next: 1,
    actor: 'maya',
    saved: [],
    wishlist: [],
    planner: [],
    visits: {},
    photos: [],
    profile: null,
    team: [],
    draft: {},
    application: {
      name: 'Amelia Reed',
      photo: 'person-amelia-profile',
      bio: 'Relaxed tailoring and versatile looks for work, travel and weekends.',
      city: 'New York',
      lang: 'English',
      years: '3',
      audience: 'Both',
      tags: ['Business', 'Casual'],
      plan: 1,
      looks: ['coffee', 'look-soft-tailoring-cairo', 'look-evening-cairo'],
      offers: [0, 1, 2, 3, 4, 5],
      days: '3',
      fee: '',
    },
  });
  let db = fresh();
  try {
    const cached = JSON.parse(sessionStorage.getItem(key));
    if (cached) {
      db = cached;
      for (const id of db.follows || []) follows.add(id);
    }
  } catch {}
  let messageTimer;
  function notice(text) {
    $('.notice')?.remove();
    const n = document.createElement('div');
    n.className = 'notice';
    n.role = 'status';
    n.textContent = text;
    phone.append(n);
    clearTimeout(messageTimer);
    messageTimer = setTimeout(() => n.remove(), 2800);
  }
  function save() {
    db.follows = [...follows];
    try {
      sessionStorage.setItem(key, JSON.stringify(db));
    } catch {
      setTimeout(() => notice('Tab storage is full. Changes last until refresh.'), 30);
    }
  }
  const esc = (value) =>
    String(value ?? '').replace(
      /[&<>"']/g,
      (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[x],
    );
  const src = (id) => (/^data:image\/jpeg;base64,[\w+/=]+$/.test(id) ? id : `assets/${esc(id)}.webp`);
  const image = (id, cls = '', alt = '') => `<img class="${cls}" src="${src(id)}" alt="${esc(alt)}">`;
  const link = (path, text, cls = 'btn') =>
    `<button type="button" class="${cls}" data-go="${path}">${text}</button>`;
  const act = (action, text, cls = 'btn') =>
    `<button type="button" class="${cls}" data-do="${action}">${text}</button>`;
  const submit = (text) => `<button type="submit" class="btn">${text}</button>`;
  const field = (label, name, val = '', attrs = 'required maxlength="80"', multi = false) =>
    `<label class="field">${label}${multi ? `<textarea rows="3" name="${name}" ${attrs}>${esc(val)}</textarea>` : `<input name="${name}" value="${esc(val)}" ${attrs}>`}</label>`;
  const select = (label, name, options, value) =>
    `<label class="field">${label}<select name="${name}">${options.map((v) => `<option ${value === v ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select></label>`;
  const choices = (title, name, options, selected) =>
    `<fieldset><legend>${title}</legend>${options.map((v) => `<label><input type="${Array.isArray(selected) ? 'checkbox' : 'radio'}" name="${name}" value="${esc(v)}" ${(Array.isArray(selected) ? selected.includes(v) : selected === v) ? 'checked' : ''}><span>${esc(v)}</span></label>`).join('')}</fieldset>`;
  const row = (path, title, sub = '', prefix = '') =>
    link(
      path,
      `${prefix}<span><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span>${icon('chevron-right', 17)}`,
      'entry',
    );
  const head = (ey, title, desc = '') =>
    `<div class="ey">${ey}</div><h2>${title}</h2>${desc ? `<p>${desc}</p>` : ''}`;
  const wrap = (title, back, body, extra = '') =>
    `<div class="screen warm service market">${statusBar}<div class="row spread pad task-head"><button class="pill" aria-label="Back" data-go="${back}">${icon('chevron-left')}</button><b>${esc(title)}</b>${extra || link('atelier', icon('house', 18), 'pill')}</div><div class="pad">${body}</div></div>`;
  const routes = new Set();
  function register(route, title, section, fn, desc, hint, after) {
    routes.add(route);
    views[route] = fn;
    const i = after ? pages.findIndex(([r]) => r === after) + 1 : pages.length;
    if (i === 0) throw new Error('Missing screen before ' + route);
    pages.splice(i, 0, [route, title, section, desc, hint]);
  }
  const route = () => location.hash.slice(1).split('/')[0];
  const stage = () => location.hash.slice(1).split('/')[1] || '';
  function show(path, keep = false) {
    const scroll = $('.screen')?.scrollTop || 0;
    save();
    if (location.hash === '#' + path) render();
    else go(path);
    if (keep) $('.screen').scrollTop = scroll;
  }
  const plans = [
    ['Starter', '10 looks · 3 active clients', 'Publish a portfolio and take your first requests.', 10, 3],
    [
      'Professional',
      '50 looks · 15 active clients',
      'Includes insights and featured placement in Discover.',
      50,
      15,
    ],
    [
      'Studio',
      'Unlimited looks and clients',
      'All Professional features, plus team management.',
      Infinity,
      Infinity,
    ],
  ];
  const types = [
    'Quick Style Advice',
    'Outfit Creation',
    'Closet Review',
    'Personal Shopping',
    'Event Styling',
    'Wardrobe Makeover',
  ];
  const pick = () => db.application;
  const who = (id) => people.find((p) => p.key === id);
  const gallery = (p = db.profile) => `<div class="gallery">${p.looks.map((id) => image(id)).join('')}</div>`;
  const avatar = (p = db.profile) => image(p.photo, 'portrait');
  function publish() {
    const p = db.profile;
    if (!p) return;
    const data = {
      key: 'guest',
      name: esc(p.name),
      direction: esc(p.tags.slice(0, 2).join(' · ')),
      bio: esc(p.bio),
    };
    if (who('guest')) Object.assign(who('guest'), data);
    else people.push(data);
  }
  publish();
  const stylistRoutes = new Set(['dashboard', 'work', 'directory', 'team', 'analytics', 'manage']);
  const isStylist = () => stylistRoutes.has(route());
  const currentJob = () =>
    ['work', 'order'].includes(route()) && db.jobs.find((j) => String(j.id) === stage().split('-')[0]);
  const plansFor = (id) => plans[id === 'guest' ? (db.profile?.plan ?? 1) : 1];
  const open = (j) => !['Completed', 'Cancelled', 'Declined'].includes(j.state);
  const titleFor = (id) => who(id)?.name || 'Stylist';
  const appLooks = [
    'maya-work',
    'maya-weekend',
    'maya-dinner',
    'noor-minimal',
    'noor-fluid',
    'noor-dinner',
    'coffee',
    'look-soft-tailoring-cairo',
    'look-evening-cairo',
    'alta-look-ivory-black-flatlay',
  ];
  const actions = {},
    forms = {};
  function sync(active) {
    const stylist = stylistRoutes.has(active);
    document
      .querySelectorAll('.roles')
      .forEach(
        (el) =>
          (el.innerHTML = ['Customer', 'Stylist']
            .map(
              (label, i) => `<button data-do="role:${i}" aria-pressed="${stylist === !!i}">${label}</button>`,
            )
            .join('')),
      );
  }
  actions.role = (value) => {
    const j = currentJob();
    if (value === '1') {
      if (j && route() === 'order') {
        db.actor = j.owner;
        return show('work/' + j.id);
      }
      if (who(route())) db.actor = route();
      if (route().endsWith('-request') && who(route().split('-')[0])) db.actor = route().split('-')[0];
      show('dashboard');
    } else show(j && route() === 'work' ? 'order/' + j.id : 'atelier');
  };
  function atelier() {
    const p = db.profile;
    return wrap(
      'My Atelier',
      'closet',
      `<div class="identity row personal">${image('person-amelia-profile', 'portrait')}<div>${head('MY STYLE PROFILE', 'Amelia Reed', 'New York · Minimal tailoring')}</div></div>
      <div class="metrics">${link('closet', `<b>${pieces.length}</b>Closet pieces`, '')}${link('library/looks', `<b>${db.saved.length + 3}</b>My Looks`, '')}${link('orders', `<b>${db.jobs.filter(open).length}</b>Open requests`, '')}</div>
      ${row('orders', 'My styling requests', 'Quotes, messages and deliveries', icon('clock-arrow-left'))}
      ${row('discover', 'Find a stylist', 'Browse portfolios and hire', icon('sparkles'))}
      <h3>Outfits I return to</h3>${link('library/looks', gallery({ looks: appLooks.slice(6, 9) }), 'wide')}
      <div class="row">${link('library/wishlist', 'Wishlist', 'plain')}${link('library/planner', 'Planner', 'plain')}</div>
      <button class="upgrade" data-do="${p ? 'mine' : 'start'}"><div class="ey">STYLEIQ FOR STYLISTS</div><h2>${p ? 'Your stylist studio' : 'Become a stylist'}</h2>
      <p>${p ? 'Manage requests, your services and portfolio.' : 'Upgrade your profile to showcase your looks and work with clients.'}</p><div class="cta">${p ? 'Switch to Stylist Mode' : db.pending ? 'Check application' : 'Explore free plans'} ${icon('arrow-right', 16)}</div></button>`,
    );
  }
  register(
    'atelier',
    'My Atelier',
    'My profile',
    atelier,
    'Start here to upgrade your account or manage styling requests.',
    'Try Become a stylist at the bottom. This demo shares one tab between two roles. Use sample details only.',
    'photography',
  );
  actions.mine = () => {
    db.actor = 'guest';
    show('dashboard');
  };
  actions.start = () => show(db.pending ? 'setup/pending' : 'plans');
  function planPage() {
    return wrap(
      'Stylist membership',
      'atelier',
      `${head('EARLY ACCESS', 'Choose your plan', 'Every plan includes a public profile, client requests and permission-based Closet access.')}
      ${plans.map(([name, limits, desc], i) => act('plan:' + i, `<div class="row spread"><h3>${name}</h3>${i === 1 ? '<em>Recommended</em>' : ''}<b>$0</b></div><strong>${limits}</strong><p>${desc}</p>`, 'plan ' + (pick().plan === i ? 'selected' : ''))).join('')}
      <p class="footnote">Free during early access. No card required.</p>${link('setup/about', 'Continue with ' + plans[pick().plan][0])}`,
    );
  }
  actions.plan = (i) => {
    pick().plan = Number(i);
    show('plans', true);
  };
  register(
    'plans',
    'Upgrade plans',
    'My profile',
    planPage,
    'Compare three zero-cost memberships.',
    'Choose a plan and continue to your profile.',
    'atelier',
  );
  function photoPicker() {
    const p = pick();
    return `<div class="row photo-picker">${avatar(p)}<label>Choose profile photo<input type="file" accept="image/jpeg,image/png,image/webp" data-photo="avatar"></label></div>`;
  }
  function offerEditor(p) {
    return `${choices(
      'Services offered',
      'offers',
      types,
      p.offers.map((i) => types[i]),
    )}
      ${field('Starting fee in USD · leave blank for quotes', 'fee', p.fee, 'type="number" min="0" max="100000" placeholder="Request a quote"')}
      ${field('Delivery time in days', 'days', p.days, 'type="number" required min="1" max="90"')}`;
  }
  function lookEditor(p) {
    return `<h3>Choose portfolio looks</h3><p>Select at least one look. Photos stay in this demo tab.</p>
      <div class="gallery picker">${[...appLooks, ...db.photos].map((id, i) => `<label><input type="checkbox" name="looks" value="${i}" ${p.looks.includes(id) ? 'checked' : ''}>${image(id, '', 'Portfolio look ' + (i + 1))}</label>`).join('')}</div>
      <label class="upload">+ Add a photo<input type="file" accept="image/jpeg,image/png,image/webp" data-photo="look"></label>`;
  }
  function application(step) {
    const p = pick();
    if (step === 'pending' && db.pending)
      return wrap(
        'Application',
        'setup/preview',
        `<div class="profile">${avatar(p)}${head('UNDER REVIEW', 'Application submitted', 'StyleIQ would review your profile and portfolio before listing you in Discover.')}</div>${act('approve', 'Simulate approval')}${link('atelier', 'Return to My Atelier', 'minor')}`,
      );
    if (step === 'preview')
      return wrap(
        'Preview profile',
        'setup/services',
        `<div class="profile">${avatar(p)}${head(esc(plans[p.plan][0].toUpperCase()), esc(p.name), esc(p.tags.join(' · ')))}</div>
      <p>${esc(p.bio)}</p><p>${esc(p.city)} · ${esc(p.lang)} · ${p.years} years</p>${gallery(p)}
      <p>${p.offers.map((i) => types[i]).join(' · ')}</p><p>${p.fee ? 'From $' + p.fee : 'Quote on request'} · ${p.days} days</p>
      ${act('apply', 'Submit for review')}${link('setup/about', 'Edit profile', 'minor')}`,
      );
    const section = step === 'expertise' ? 2 : step === 'services' ? 3 : 1;
    return wrap(
      'Create your profile',
      ['plans', 'setup/about', 'setup/expertise'][section - 1],
      `${head('STEP ' + section + ' OF 3', ['About you', 'Your expertise', 'Portfolio & services'][section - 1])}
      <form data-form="setup">${
        section === 1
          ? `${photoPicker()}${field('Professional name', 'name', p.name, 'required maxlength="45"')}
      ${field('Bio', 'bio', p.bio, 'required maxlength="260"', true)}${field('Years of experience', 'years', p.years, 'required type="number" min="0" max="80"')}
      ${field('Location', 'city', p.city)}${field('Languages', 'lang', p.lang)}`
          : section === 2
            ? choices('Who do you style?', 'audience', ['Women', 'Men', 'Both'], p.audience) +
              choices(
                'Specialties',
                'tags',
                [
                  'Casual',
                  'Business',
                  'Luxury',
                  'Streetwear',
                  'Evening',
                  'Personal Shopping',
                  'Wardrobe Styling',
                  'Special Occasions',
                ],
                p.tags,
              )
            : lookEditor(p) + offerEditor(p)
      }
      ${submit(section === 3 ? 'Preview profile' : 'Continue')}</form>`,
    );
  }
  register(
    'setup',
    'Create profile',
    'My profile',
    application,
    'Introduce yourself, choose services and preview your portfolio.',
    'Submit for review and simulate approval to appear in Discover.',
    'plans',
  );
  function collect(p, f) {
    const data = new FormData(f);
    for (const k of ['name', 'city', 'bio', 'years', 'lang', 'audience', 'days', 'fee'])
      if (data.has(k)) p[k] = data.get(k).trim();
    if (f.elements.tags) p.tags = data.getAll('tags');
    if (f.elements.offers) p.offers = data.getAll('offers').map((v) => types.indexOf(v));
    if (f.elements.looks) p.looks = data.getAll('looks').map((i) => [...appLooks, ...db.photos][Number(i)]);
  }
  function valid(p) {
    if (!p.tags.length || !p.offers.length || !p.looks.length) {
      notice('Choose at least one specialty, service and look.');
      return false;
    }
    if (p.looks.length > plans[p.plan][3]) {
      notice('Too many looks for this plan.');
      return false;
    }
    if (!p.name || !p.city || !p.lang || !p.bio || !p.days || !p.years) {
      notice('Complete the required profile fields.');
      return false;
    }
    return true;
  }
  forms.setup = (data, f) => {
    const p = pick();
    collect(p, f);
    if (f.elements.name && (!p.name || !p.bio || !p.city || !p.lang))
      return notice('Complete the profile fields.');
    if (f.elements.tags && !p.tags.length) return notice('Select a specialty.');
    if (f.elements.offers && !valid(p)) return;
    show('setup/' + (f.elements.tags ? 'services' : f.elements.offers ? 'preview' : 'expertise'));
  };
  actions.apply = () => {
    if (valid(pick())) {
      db.pending = true;
      show('setup/pending');
    }
  };
  actions.approve = () => {
    if (!db.pending || !valid(pick())) return show('setup/preview');
    db.profile = structuredClone(pick());
    db.pending = false;
    publish();
    actions.mine();
    notice('Approved · Your profile is live in Discover.');
  };

  const project = installProjects({
    db,
    esc,
    image,
    link,
    act,
    submit,
    field,
    select,
    choices,
    row,
    head,
    wrap,
    register,
    route,
    stage,
    show,
    save,
    notice,
    types,
    plansFor,
    who,
    titleFor,
    open,
    actions,
    forms,
    currentJob,
    isStylist,
    settings,
  });
  const mine = () => db.jobs.filter((j) => j.owner === db.actor);
  const queue = (j) => ['Requested', 'Quoted'].includes(j.state);
  const running = (j) => open(j) && !queue(j);
  const accounts = () =>
    `<label class="field">Stylist workspace<select id="account">${people.map((p) => `<option value="${p.key}" ${p.key === db.actor ? 'selected' : ''}>${p.name}${p.key === 'guest' ? ' · Your profile' : ''}</option>`).join('')}</select></label>`;
  function dashboard() {
    const me = who(db.actor);
    const list = mine();
    const menu = [
      ['requests', 'Requests', list.filter(queue).length],
      ['active', 'Active projects', list.filter(running).length],
      ['clients', 'My clients', new Set(list.map(project.person)).size],
    ];
    return wrap(
      'Stylist mode',
      'atelier',
      `${accounts()}<div class="dash row">${portrait(me)}<div>${head(plansFor(me.key)[0].toUpperCase(), me.name, `${list.filter((j) => j.state === 'Completed').length} completed projects`)}</div></div>
      <div class="metrics">${menu.map(([key, title, n]) => link('directory/' + key, `<b>${n}</b>${title}`, '')).join('')}</div>
      ${list.some(open) ? `<h3>Up next</h3>${project.card(list.find(open), true)}` : `<p>Switch to Customer to send ${me.name} a request.</p>${link(me.key, 'View public profile', 'plain')}`}
      ${row('directory/messages', 'Messages', 'Conversations with clients', icon('menu'))}
      ${row('manage/portfolio', 'Portfolio', 'Update your featured looks', icon('images'))}
      ${row('manage/services', 'Services', 'Fees and delivery times', icon('shirt'))}
      ${row('analytics', 'Insights', 'Profile visits and reviews', icon('sparkles'))}
      ${me.key === 'guest' && db.profile.plan === 2 ? row('team', 'Team', 'Manage studio members') : ''}
      ${list.some(open) ? link(me.key, 'View public profile', 'minor') : ''}${!db.profile ? link('plans', 'Create your own stylist profile', 'plain') : ''}`,
    );
  }
  const hint =
    'Use the Customer and Stylist switches to see the same project from both sides. All activity stays in this demo tab.';
  register(
    'dashboard',
    'Overview',
    'Stylist workspace',
    dashboard,
    'Review incoming briefs and manage your work. Select a stylist to see only their projects.',
    hint,
  );
  register(
    'directory',
    'Requests & clients',
    'Stylist workspace',
    (tab) => {
      const lists = {
        requests: ['Requests', queue],
        active: ['Active projects', running],
        clients: ['My clients', () => true],
        messages: ['Messages', (j) => j.chat.length],
      };
      const [title, test] = Object.hasOwn(lists, tab) ? lists[tab] : lists.requests;
      const jobs = mine().filter(test);
      return wrap(
        title,
        'dashboard',
        head('STYLIST · ' + titleFor(db.actor), title) +
          (jobs.length
            ? (tab === 'clients'
                ? `<h3>${db.actor === 'guest' ? 'Sarah Mitchell' : 'Amelia Reed'}</h3>`
                : '') + jobs.map((j) => project.card(j, true, tab === 'messages')).join('')
            : `<div class="empty">Nothing here yet. Try a request as a customer.</div>${link(db.actor, 'View ' + titleFor(db.actor) + '’s profile')}`),
      );
    },
    'Find requests, projects and client messages.',
    'Select a project to open the brief, shared Closet, looks and conversation.',
  );
  function settings(id) {
    return (
      db.settings?.[id] ||
      (id === 'guest' ? db.profile : { offers: [0, 1, 2, 3, 4, 5], days: '3', fee: '', looks: who(id).looks })
    );
  }
  function manage(tab) {
    const portfolio = tab !== 'services',
      p = settings(db.actor);
    return wrap(
      'Manage profile',
      'dashboard',
      head(titleFor(db.actor), portfolio ? 'Portfolio' : 'Services') +
        `<form data-form="manage">${portfolio ? lookEditor(p) : offerEditor(p)}${submit('Save changes')}</form>`,
    );
  }
  register(
    'manage',
    'Portfolio & services',
    'Stylist workspace',
    manage,
    'Manage the selected stylist’s public offering.',
    'Select Services or Portfolio from Overview.',
  );
  forms.manage = (data, f) => {
    const p = structuredClone(settings(db.actor));
    collect(p, f);
    if (!p.offers.length || !p.looks.length || p.looks.length > plansFor(db.actor)[3])
      return notice('Check your plan limit and select at least one item.');
    if (db.actor === 'guest') {
      Object.assign(db.profile, p);
      db.application = structuredClone(db.profile);
    } else (db.settings ??= {})[db.actor] = p;
    show('dashboard');
    notice('Changes saved.');
  };
  register(
    'analytics',
    'Insights',
    'Stylist workspace',
    () => {
      if (plansFor(db.actor)[0] === 'Starter')
        return wrap(
          'Insights',
          'dashboard',
          head('STARTER', 'Unlock insights', 'Insights are included with Professional and Studio.') +
            link('plans', 'Compare plans'),
        );
      const ls = mine(),
        ratings = ls.filter((j) => j.rating);
      return wrap(
        'Insights',
        'dashboard',
        head('THIS DEMO TAB', titleFor(db.actor)) +
          `<div class="metrics"><span><b>${db.visits[db.actor] || 0}</b>Views</span><span><b>${ls.length}</b>Requests</span><span><b>${ratings.length ? (ratings.reduce((s, j) => s + j.rating, 0) / ratings.length).toFixed(1) : '—'}</b>Rating</span></div><h3>Client reviews</h3>` +
          reviews(db.actor),
      );
    },
    'Activity is calculated from this session.',
    hint,
  );
  register(
    'team',
    'Studio team',
    'Stylist workspace',
    () =>
      wrap(
        'Team',
        'dashboard',
        db.profile?.plan === 2 && db.actor === 'guest'
          ? `<h2>Studio members</h2>${db.team.map((n, i) => act('remove:' + i, esc(n) + ' · Remove', 'plain')).join('')}<form data-form="team">${field('Member name', 'member')}${submit('Add team member')}</form><p>Demo roster only. Members cannot access client data.</p>`
          : head(
              'STUDIO PLAN',
              'Build your team',
              'To try this feature, select Studio and approve your profile. Choose your own account in Stylist mode.',
            ) + link('plans', 'Compare plans'),
      ),
    'Studio members are local examples.',
    hint,
  );
  forms.team = (f) => {
    db.team.push(f.member);
    show('team');
  };
  actions.remove = (i) => {
    db.team.splice(+i, 1);
    show('team');
  };
  function reviews(id) {
    return (
      db.jobs
        .filter((j) => j.owner === id && j.rating)
        .map(
          (j) =>
            `<div class="box"><b>${j.owner === 'guest' ? 'Sarah' : 'Amelia'} · ${'★'.repeat(j.rating)}</b><p>${esc(j.review)}</p></div>`,
        )
        .join('') || '<p>No reviews yet.</p>'
    );
  }
  function profileDetails(id) {
    const p = settings(id);
    return `<h3>Services</h3><p>${p.fee ? 'From $' + p.fee : 'Quote on request'} · ${p.days} days</p>${p.offers.map((i) => row(id + '-request/s' + i, types[i])).join('')}
      ${id === 'guest' ? `<h3>Experience</h3><p>${esc(p.city)} · ${esc(p.lang)} · ${esc(p.years)} years · ${esc(p.audience)}</p>` : ''}<h3>Reviews</h3>${reviews(id)}`;
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-do]');
    if (!b) return;
    const [action, ...args] = b.dataset.do.split(':');
    actions[action](...args);
  });
  document.addEventListener('submit', (e) => {
    const f = e.target;
    if (!f.dataset.form) return;
    e.preventDefault();
    for (const input of f.querySelectorAll('[required]'))
      if (!input.value.trim()) {
        input.focus();
        notice('Enter a value to continue.');
        return;
      }
    forms[f.dataset.form](Object.fromEntries(new FormData(f)), f);
  });
  document.addEventListener('change', async (e) => {
    const el = e.target;
    if (el.id === 'account') {
      db.actor = el.value;
      return show('dashboard');
    }
    if (!el.dataset.photo || !el.files[0]) return;
    const f = el.form;
    try {
      const file = el.files[0];
      if (file.size > 12000000 || !/^image\/(jpeg|png|webp)$/.test(file.type)) throw Error();
      const img = await createImageBitmap(file);
      if (!el.isConnected) {
        img.close();
        return;
      }
      const canvas = document.createElement('canvas'),
        ratio = Math.min(1, 450 / Math.max(img.width, img.height));
      canvas.width = Math.round(img.width * ratio);
      canvas.height = Math.round(img.height * ratio);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      img.close();
      const url = canvas.toDataURL('image/jpeg', 0.8);
      if (el.dataset.photo === 'avatar') {
        pick().photo = url;
        f.querySelector('.portrait').src = url;
      } else {
        const id = appLooks.length + db.photos.length;
        db.photos.push(url);
        f.querySelector('.picker').insertAdjacentHTML(
          'beforeend',
          `<label><input type="checkbox" name="looks" value="${id}" checked>${image(url)}</label>`,
        );
      }
      save();
    } catch {
      notice('Choose a JPG, PNG or WebP photo under 12 MB.');
    }
  });
  const order = [
    'Closet Concierge',
    'In-home photo session',
    'My profile',
    'Personal styling',
    'Customer projects',
    'Stylist workspace',
  ];
  pages.sort((a, b) => order.indexOf(a[2]) - order.indexOf(b[2]));
  return {
    routes,
    sync,
    save,
    avatar,
    gallery,
    profileDetails,
    rank: (p) => Number(p.key === 'guest' && db.profile?.plan > 0),
    custom: (id) => db.settings?.[id],
    viewed: (id) => {
      db.visits[id] = (db.visits[id] || 0) + 1;
      save();
    },
    reset() {
      Object.assign(db, fresh(), { settings: {}, pending: false });
      people.splice(2);
      save();
    },
  };
}
