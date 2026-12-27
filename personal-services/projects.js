function installProjects(ctx) {
  const {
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
  } = ctx;
  const hint =
    'Use the role switch to continue as the other person in the same tab. No payment or real messages.';
  const replies = ['Requested', 'Quoted'];
  const making = ['In progress', 'Changes requested'];
  const slots = ['Top', 'Bottom', 'Shoes', 'Accessories'];
  const catalog = [
    'ivory-eyelet-shirt',
    'black-tailored-trousers',
    'tan-suede-loafers',
    'oxblood-crescent-bag',
  ];
  const mine = pieces.map(([id]) => id);
  const readable = (id) => id.replaceAll('-', ' ').replace(/^./, (v) => v.toUpperCase());
  const person = (j) => (j.owner === 'guest' ? 'Sarah Mitchell' : 'Amelia Reed');
  const name = (j) => (isStylist() ? person(j) : titleFor(j.owner));
  // Customer and stylist use the same project. Each published delivery is a snapshot.
  const blank = (owner) => ({
    owner,
    type: settings(owner).offers[0],
    occasion: '',
    when: 'Next week',
    budget: '',
    share: 'Selected pieces',
    items: [],
    notes: '',
  });
  const briefKey = () => route().split('-')[0];
  const getDraft = (owner) => (db.draft[owner] ??= blank(owner));
  const sharing = ['Entire Closet', 'Selected pieces', 'No access'];
  const line = (a, b) => `<div class="fact"><span>${a}</span><b>${esc(b)}</b></div>`;
  const facts = (j) =>
    `<div class="box">${line('Service', types[j.type])}${line('Occasion', j.occasion)}${line('Timing', j.when)}${line('Shopping budget', j.budget ? '$' + j.budget : 'Open')}${line('Closet', j.share + ' · ' + j.items.length)}${line('Style Twin', j.twin ? 'Shared' : 'Private')}${j.notes ? `<p>${esc(j.notes)}</p>` : ''}</div>`;
  const wardrobe = (items) =>
    `<div class="gallery">${items.map((id) => image(id, '', readable(id))).join('')}</div>`;
  function piecePicker(d) {
    return `<div class="gallery picker" id="shared" ${d.share === sharing[1] ? '' : 'hidden'}>${mine.map((id, i) => `<label><input type="checkbox" name="piece" value="${i}" ${d.items.includes(id) ? 'checked' : ''}>${image(id, '', readable(id))}</label>`).join('')}</div>`;
  }
  document.addEventListener('change', (e) => {
    if (e.target.name === 'share' && $('#shared')) $('#shared').hidden = e.target.value !== sharing[1];
  });
  function request(owner, step) {
    if (!who(owner)) return intro();
    const path = owner + '-request',
      d = getDraft(owner),
      p = settings(owner);
    if (/^s\d$/.test(step) && p.offers.includes(+step[1])) d.type = +step[1];
    if (!p.offers.includes(d.type)) d.type = p.offers[0];
    const last = db.jobs.find((j) => open(j) && j.owner === owner && j.id !== d.edit);
    const caption = `${titleFor(owner)} · ${p.fee ? 'From $' + esc(p.fee) : 'Quote on request'} · ${esc(p.days)} days`;
    if (step === 'review' && d.occasion && d.reviewed) {
      return wrap(
        'Review request',
        path,
        head('STEP 3 OF 3', titleFor(owner), caption) +
          facts(d) +
          wardrobe(d.items) +
          `<p>Only the pieces shown here will be shared with this stylist. You can revoke access at any time.</p>
        <p class="footnote">Demo only · No message or payment leaves this tab.</p>` +
          act('send', d.edit ? 'Save changes' : 'Submit request') +
          link(path, 'Edit brief', 'minor'),
      );
    }
    if (step === 'access' && d.occasion)
      return wrap(
        'Closet access',
        path,
        `<form data-form="access">
      ${head('STEP 2 OF 3', 'What can they see?', 'Share photos of your pieces for this project only. No access to your account or other projects.')}
      ${choices('Closet permission', 'share', sharing, d.share)}${piecePicker(d)}
      <p>Without Closet access, your stylist can still use suggested pieces.</p>
      <label class="twin row">${image('twin')}<span><b>Share my Style Twin</b><small>Optional visual reference for this project only.</small></span><input type="checkbox" name="twin" ${d.twin ? 'checked' : ''}></label>${submit('Review request')}</form>`,
      );
    return wrap(
      'Hire a stylist',
      owner,
      `${head('STEP 1 OF 3', 'Your styling brief', caption)}
      ${owner === 'guest' ? '<p>Previewing as Sarah Mitchell, a sample client.</p>' : ''}
      ${last ? row('order/' + last.id, 'View existing request', types[last.type] + ' · ' + last.state) : ''}
      <form data-form="brief">${select(
        'Service',
        'service',
        p.offers.map((i) => types[i]),
        types[d.type],
      )}
      ${field('Occasion or goal', 'occasion', d.occasion, 'required maxlength="90" placeholder="e.g. Summer wedding in June"')}
      ${select('When do you need it?', 'when', ['This week', 'Next week', 'This month', 'Flexible'], d.when)}
      ${field('Shopping budget · USD, optional', 'budget', d.budget, 'type="number" min="0" max="999999" placeholder="No fixed budget"')}
      ${field('Preferences · optional', 'notes', d.notes, 'maxlength="450" placeholder="Colors, fit or anything to avoid"', true)}
      ${submit('Choose Closet access')}</form>`,
    );
  }
  forms.brief = (f) => {
    const k = briefKey();
    Object.assign(getDraft(k), {
      reviewed: false,
      type: types.indexOf(f.service),
      occasion: f.occasion.trim(),
      when: f.when,
      budget: f.budget,
      notes: f.notes.trim(),
    });
    show(k + '-request/access');
  };
  forms.access = (f, form) => {
    const k = briefKey(),
      d = getDraft(k);
    const items =
      f.share === sharing[0]
        ? mine.slice()
        : f.share === sharing[1]
          ? new FormData(form).getAll('piece').map((i) => mine[i])
          : [];
    if (f.share === sharing[1] && !items.length)
      return notice('Choose at least one piece or select No access.');
    Object.assign(d, { items, share: f.share, twin: f.twin === 'on', reviewed: true });
    show(k + '-request/review');
  };
  actions.send = () => {
    const k = briefKey(),
      d = db.draft[k];
    if (!d?.occasion || !d.reviewed) return;
    let j = db.jobs.find((v) => v.id === d.edit);
    if (j) {
      if (j.state !== 'Requested') {
        delete db.draft[k];
        show('order/' + j.id);
        return notice('The stylist has responded. This brief is now locked.');
      }
      Object.assign(j, d);
      delete j.edit;
    } else {
      const clients = new Set(db.jobs.filter((v) => v.owner === k && open(v)).map(person));
      if (!clients.has(person(d)) && clients.size >= plansFor(k)[4])
        return notice('This stylist is at capacity. Please choose another.');
      j = {
        ...d,
        id: db.next++,
        state: 'Requested',
        chat: [],
        looks: [],
        delivery: [],
        version: 0,
        fee: settings(k).fee,
      };
      db.jobs.unshift(j);
    }
    db.actor = k;
    delete db.draft[k];
    show('order/' + j.id);
    notice('Request saved · Switch to Stylist to reply.');
  };
  function card(j, stylist = false, chat = false) {
    const msg = j.chat.at(-1);
    return row(
      (stylist ? 'work/' : 'order/') + j.id + (chat ? '-chat' : ''),
      `${types[j.type]} · ${stylist ? person(j) : who(j.owner).name.replaceAll('&amp;', '&')}`,
      chat && msg ? msg.text : `#${String(j.id).padStart(3, '0')} · ${j.state}`,
      portrait(who(j.owner)),
    );
  }
  const intro = () =>
    wrap(
      'Stylist profile',
      'atelier',
      head(
        'YOUR PORTFOLIO',
        'Create a stylist profile',
        'Complete your profile and simulate approval to make it visible in Discover.',
      ) + link('plans', 'Choose a plan'),
    );
  register(
    'guest',
    'Your public profile',
    'My profile',
    () => (who('guest') ? profile(who('guest'), 2) : intro()),
    'Preview your approved profile as a sample client.',
    hint,
    'setup',
  );
  for (const id of ['maya', 'noor', 'guest']) {
    register(
      id + '-request',
      'Hire ' + (id === 'guest' ? 'your profile' : who(id).name.split(' ')[0]),
      id === 'guest' ? 'My profile' : 'Personal styling',
      (step) => request(id, step),
      'Choose a service and decide which pieces to share.',
      hint,
      id,
    );
  }
  register(
    'orders',
    'My requests',
    'Customer projects',
    () =>
      wrap(
        'Customer',
        'atelier',
        head('PERSONAL STYLING', 'My requests') +
          (db.jobs.length
            ? db.jobs.map((j) => card(j)).join('')
            : '<p>No requests yet. Choose a stylist to begin.</p>') +
          link('discover', 'Find a stylist'),
      ),
    'Open a brief to check quotes, chat or review a delivery.',
    hint,
  );
  const view = (j, tab = '') => (isStylist() ? 'work/' : 'order/') + j.id + (tab ? '-' + tab : '');
  function tabsFor(j, tab) {
    return `<div class="tabs">${['brief', 'closet', 'looks', 'chat'].map((t, i) => link(view(j, t), ['Brief', 'Closet', isStylist() ? 'Create Looks' : 'Delivery', 'Chat'][i], t === tab ? 'on' : '')).join('')}</div>`;
  }
  const statusText = {
    Requested: [
      'Review the brief, ask a question or propose your fee.',
      'Your request is waiting for a reply.',
    ],
    Quoted: [
      'Waiting for your client to review the quote.',
      'Review the fee and delivery time. No payment will be taken.',
    ],
    'In progress': ['Create looks or send written advice.', 'Your stylist is working on the brief.'],
    Delivered: ['Waiting for client feedback.', 'Your styling is ready to review.'],
    'Changes requested': ['Read the feedback and update your delivery.', 'Your stylist has your feedback.'],
    Completed: ['Project complete.', 'Your project is complete.'],
    Declined: ['This project is closed.', 'This project is closed.'],
    Cancelled: ['The client cancelled this request.', 'You cancelled this request.'],
  };
  function brief(j) {
    const pro = isStylist();
    const quote = j.quote
      ? `<div class="box">${line('Styling fee', '$' + j.quote.amount)}${line('Delivery', j.quote.days + ' days')}<p>${esc(j.quote.text)}</p></div>`
      : '';
    let buttons = '';
    if (j.state === 'Requested')
      buttons = pro
        ? act('accept', 'Accept request') +
          link(view(j, 'quote'), 'Send a quote', 'plain') +
          link(view(j, 'chat'), 'Ask a question', 'plain') +
          link(view(j, 'decline'), 'Decline request', 'minor')
        : act('editBrief', 'Edit request', 'plain');
    if (j.state === 'Quoted' && !pro)
      buttons = act('agree', 'Accept quote') + link(view(j, 'decline'), 'Decline quote', 'minor');
    if (!pro && replies.includes(j.state)) buttons += link(view(j, 'cancel'), 'Cancel request', 'minor');
    if (making.includes(j.state) && pro) buttons = link(view(j, 'looks'), 'Open styling workspace');
    if (j.version) buttons += link(view(j, 'looks'), pro ? 'View delivery' : 'Review delivery');
    if (!open(j))
      buttons += link(pro ? 'dashboard' : 'discover', pro ? 'Back to overview' : 'Explore stylists', 'plain');
    return `<p>${statusText[j.state][pro ? 0 : 1]}</p>${j.feedback ? `<div class="box"><b>Client feedback</b><p>${esc(j.feedback)}</p></div>` : ''}
      ${quote}${facts(j)}${buttons}
      ${open(j) ? act('role:' + (pro ? 0 : 1), pro ? 'Switch to Customer' : 'Switch to Stylist', 'switch') : ''}`;
  }
  function twin(j) {
    return j.twin
      ? `<details class="reference"><summary>Style Twin · Shared reference</summary>${image('twin', '', 'Client Style Twin')}</details>`
      : '';
  }
  actions.unshare = () => {
    const j = currentJob();
    if (!j || isStylist()) return;
    j.twin = false;
    if (db.draft[j.owner]?.edit === j.id) db.draft[j.owner].twin = false;
    show(view(j, 'closet'));
  };
  function closetPanel(j) {
    return `<h3>${j.items.length} shared pieces</h3><p>${j.items.length ? 'Only these pieces are available for this project.' : 'No Closet access. Suggested pieces are still available.'}</p>
      ${twin(j)}${j.twin && !isStylist() ? act('unshare', 'Stop sharing Style Twin', 'minor') : ''}
      ${wardrobe(j.items)}${j.items.length && !isStylist() ? link(view(j, 'revoke'), 'Revoke Closet access', 'plain') : ''}`;
  }
  function chat(j) {
    return `<div class="messages">${j.chat.map((m) => `<div class="bubble ${m.pro === isStylist() ? 'own' : ''}"><small>${m.pro ? titleFor(j.owner) : person(j)}</small>${esc(m.text)}</div>`).join('') || '<p>Ask a question about the brief, the budget or an outfit.</p>'}</div>
      ${open(j) ? `<form data-form="chat">${field('Message', 'text', '', 'required maxlength="500" placeholder="Write a message…"', true)}${submit('Send message')}</form>` : ''}`;
  }
  // Keep the stylist view scoped to the selected demo account, including on history navigation.
  function projectPage() {
    const j = currentJob(),
      pro = isStylist(),
      back = pro ? 'dashboard' : 'orders';
    if (!j || (pro && j.owner !== db.actor))
      return wrap(
        'Projects',
        back,
        head('PROJECTS', 'Choose a request', 'Select an existing project or submit a brief as a customer.') +
          db.jobs
            .filter((v) => !pro || v.owner === db.actor)
            .map((v) => card(v, pro))
            .join('') +
          link(back, 'View ' + (pro ? 'dashboard' : 'requests')) +
          link('discover', 'Explore stylists', 'minor'),
      );
    const tab = stage().split('-')[1] || 'brief';
    const panels = {
      brief: () => brief(j),
      closet: () => closetPanel(j),
      looks: () => looks(j),
      chat: () => chat(j),
    };
    const secondary = !Object.hasOwn(panels, tab);
    let body = '';
    if (tab === 'quote' && pro && j.state === 'Requested') {
      body = `<form data-form="quote"><h3>Propose a quote</h3>${field('Styling fee · USD', 'amount', j.fee, 'required type="number" min="0" max="99999"')}${field('Delivery in days', 'days', settings(j.owner).days, 'required type="number" min="1" max="90"')}${field('What’s included', 'text', '', 'required maxlength="300"', true)}${submit('Send quote')}</form>`;
    } else if (['decline', 'cancel', 'revoke'].includes(tab)) {
      const label =
        tab === 'revoke'
          ? 'Revoke Closet access'
          : tab === 'cancel'
            ? 'Cancel request'
            : 'Decline ' + (pro ? 'request' : 'quote');
      body = `<h3>${label}?</h3><p>${tab === 'revoke' ? 'The stylist will lose access to your shared pieces. Unsent looks containing them will be cleared.' : 'This will close the project and remove shared Closet access.'}</p>${act(tab, label, 'btn danger')}${link(view(j), 'Go back', 'minor')}`;
    } else body = panels[Object.hasOwn(panels, tab) ? tab : 'brief']();
    return wrap(
      pro ? 'Stylist workspace' : 'My request',
      secondary ? view(j) : back,
      `<div class="project">${head(`${j.state.toUpperCase()} · #${j.id}`, types[j.type], (pro ? titleFor(j.owner) + ' for ' : 'With ') + name(j))}</div>
      ${secondary ? '' : tabsFor(j, tab)}${body}<p class="footnote">Demo only · No real messages or payments.</p>`,
    );
  }
  register(
    'order',
    'Request details',
    'Customer projects',
    projectPage,
    'Respond to quotes and review a delivery.',
    hint,
  );
  register(
    'work',
    'Client workspace',
    'Stylist workspace',
    projectPage,
    'Review the brief, style shared pieces or send written advice.',
    hint,
  );
  function active(pro, states) {
    const j = currentJob();
    if (!j || isStylist() !== pro || (pro && db.actor !== j.owner) || !states.includes(j.state)) return null;
    return j;
  }
  function change(j, state, tab = '') {
    if (state !== 'Requested' && db.draft[j.owner]?.edit === j.id) delete db.draft[j.owner];
    j.state = state;
    show(view(j, tab));
  }
  actions.editBrief = () => {
    const j = active(false, ['Requested']);
    if (!j) return;
    const { owner, type, occasion, when, budget, share, items, notes, twin, id } = j;
    db.draft[owner] = { owner, type, occasion, when, budget, share, items, notes, twin, edit: id };
    show(owner + '-request');
  };
  actions.accept = () => {
    const j = active(true, ['Requested']);
    if (j) change(j, 'In progress', 'looks');
  };
  forms.quote = (f) => {
    const j = active(true, ['Requested']);
    if (!j) return;
    j.quote = f;
    change(j, 'Quoted');
  };
  actions.agree = () => {
    const j = active(false, ['Quoted']);
    if (j) change(j, 'In progress');
  };
  function revoke(j) {
    j.items = [];
    j.share = 'No access';
    j.looks = j.looks.filter((l) => l.items.every((id) => !mine.includes(id)));
    delete j.canvas;
    if (db.draft[j.owner]?.edit === j.id) delete db.draft[j.owner];
  }
  actions.revoke = () => {
    const j = currentJob();
    if (!j || isStylist()) return;
    revoke(j);
    show(view(j, 'closet'));
  };
  actions.cancel = () => {
    const j = active(false, replies);
    if (j) {
      j.twin = false;
      revoke(j);
      change(j, 'Cancelled');
    }
  };
  actions.decline = () => {
    const j = active(isStylist(), [isStylist() ? 'Requested' : 'Quoted']);
    if (j) {
      j.twin = false;
      revoke(j);
      change(j, 'Declined');
    }
  };
  forms.chat = (f) => {
    const j = currentJob();
    if (!j || !open(j) || (isStylist() && db.actor !== j.owner)) return;
    j.chat.push({ pro: isStylist(), text: f.text.trim() });
    show(view(j, 'chat'));
    $('.screen').scrollTop = $('.screen').scrollHeight;
  };

  const slotFor = (id) =>
    catalog.includes(id)
      ? catalog.indexOf(id)
      : [0, 0, 1, 2, 3, 0, 3][pieces.find(([key]) => key === id)?.[1]];
  const allowed = (j, id) => catalog.includes(id) || j.items.includes(id);
  const safeItems = (j, l) => l.items.filter((id) => !isStylist() || allowed(j, id));
  function board(items) {
    return `<div class="board">${slots
      .map((s, i) => {
        const id = items.find((item) => slotFor(item) === i);
        return `<div>${id ? image(id, '', readable(id)) : `<small>${s}</small>`}</div>`;
      })
      .join('')}</div>`;
  }
  function finished(items) {
    return `<div class="finished count-${items.length}">${items.map((id) => image(id, '', readable(id))).join('')}</div>`;
  }
  function composer(j) {
    const c = (j.canvas ??= { slot: 0, items: [], title: 'Look ' + (j.looks.length + 1), note: '' });
    const options = [...j.items, ...catalog].filter((id) => slotFor(id) === c.slot);
    return `${twin(j)}<h3>${c.edit == null ? 'Create a look' : 'Edit look'}</h3>${board(c.items)}
      <div class="tabs">${slots.map((s, i) => act('slot:' + i, s, i === c.slot ? 'on' : '')).join('')}</div>
      <div class="rail-items">${options.map((id) => act('piece:' + id, image(id, '', readable(id)) + `<small>${catalog.includes(id) ? 'Suggested' : 'Closet'}</small>`, c.items.includes(id) ? 'chosen' : '')).join('')}</div>
      <form data-form="look">${field('Look name', 'title', c.title, 'required maxlength="54"')}${field('Styling notes', 'note', c.note, 'maxlength="350" placeholder="Why this combination works…"', true)}
      ${submit(c.edit == null ? 'Add look to delivery' : 'Save look')}</form>
      ${c.edit != null || c.items.length ? act('clearCanvas', c.edit != null ? 'Cancel edit' : 'Clear selection', 'minor') : ''}`;
  }
  function lookCard(j, l, i, draft = false) {
    const items = safeItems(j, l);
    const ref = j.id + '-' + j.version + '-' + i;
    return `<div class="look-card">${items.length === l.items.length ? finished(items) : '<p>Access to the original Closet pieces has ended.</p>'}<h3>${esc(l.title)}</h3><p>${esc(l.note)}</p>
      ${items
        .map(
          (
            id,
          ) => `<div class="row piece-line">${image(id)}<span>${esc(readable(id))}<small>${catalog.includes(id) ? 'Shopping suggestion' : 'Closet'}</small></span>
        ${!isStylist() && catalog.includes(id) ? act('wish:' + id, db.wishlist.includes(id) ? 'Saved' : 'Wishlist', 'small') : ''}</div>`,
        )
        .join('')}
      ${
        draft
          ? `<div class="row">${act('editLook:' + i, 'Edit', 'minor')}${act('deleteLook:' + i, 'Remove', 'minor')}</div>`
          : isStylist()
            ? ''
            : `<div class="row">${act('saveLook:' + i, db.saved.some((o) => o.ref === ref) ? 'Saved to Looks' : 'Save to My Looks', 'plain')}${act('planLook:' + i, 'Add to Planner', 'plain')}</div>
       ${j.planning === i ? `<form data-form="date">${field('Wear on', 'date', '', 'type="date" required')}${submit('Save date')}</form>` : ''}`
      }</div>`;
  }
  function looks(j) {
    if (isStylist() && making.includes(j.state)) {
      return `${j.feedback ? `<div class="box"><b>Revision requested</b><p>${esc(j.feedback)}</p></div>` : ''}
      ${composer(j)}<h3>Delivery · ${j.looks.length} looks</h3>
      ${j.looks.map((l, i) => lookCard(j, l, i, true)).join('')}
      <form data-form="deliver">${field('Personal advice', 'advice', j.advice || '', 'maxlength="900" placeholder="Add advice, a Closet review or shopping tips…"', true)}
      <p>Deliver saved looks, written advice or both. Suggested items can be saved to the client’s Wishlist.</p>
      ${submit(j.version ? 'Deliver revision' : 'Deliver to client')}</form>`;
    }
    if (!j.version)
      return '<div class="empty">Your delivery will appear here when the stylist sends it.</div>';
    return `<h3>Styling delivery · ${j.version}</h3><p>${esc(j.message)}</p>
      ${j.delivery.map((l, i) => lookCard(j, l, i)).join('')}
      ${
        !isStylist() && j.state === 'Delivered'
          ? `${act('complete', 'Approve & complete')}
        <form data-form="revision">${field('What would you like changed?', 'text', '', 'required maxlength="500"', true)}${submit('Request changes')}</form>`
          : ''
      }
      ${
        j.rating
          ? `<div class="box"><b>${'★'.repeat(j.rating)}</b><p>${esc(j.review)}</p></div>`
          : j.state === 'Completed' && !isStylist()
            ? `<form data-form="review"><h3>Rate your stylist</h3>
        ${choices('Stars', 'rating', ['1', '2', '3', '4', '5'], '5')}${field('Review · optional', 'text', '', 'maxlength="400"', true)}${submit('Publish review')}</form>`
            : ''
      }
      ${!isStylist() ? link('library/looks', 'Open my saved looks', 'minor') : ''}`;
  }
  const edit = () => active(true, making);
  const showCanvas = (j) => show(view(j, 'looks'), true);
  actions.slot = (i) => {
    const j = edit();
    if (j) {
      j.canvas.slot = +i;
      showCanvas(j);
    }
  };
  actions.piece = (id) => {
    const j = edit();
    if (!j || !allowed(j, id)) return;
    const c = j.canvas;
    const old = c.items.includes(id);
    c.items = c.items.filter((x) => slotFor(x) !== slotFor(id));
    if (!old) c.items.push(id);
    showCanvas(j);
  };
  document.addEventListener('input', (e) => {
    const form = e.target.form?.dataset.form;
    if (!['look', 'deliver'].includes(form)) return;
    const j = edit();
    if (!j) return;
    if (form === 'look') j.canvas[e.target.name] = e.target.value;
    else j.advice = e.target.value;
    save();
  });
  actions.clearCanvas = () => {
    const j = edit();
    if (j) {
      delete j.canvas;
      showCanvas(j);
    }
  };
  actions.editLook = (i) => {
    const j = edit();
    if (!j) return;
    j.canvas = { ...structuredClone(j.looks[i]), edit: +i, slot: 0 };
    show(view(j, 'looks'));
  };
  actions.deleteLook = (i) => {
    const j = edit();
    if (!j) return;
    j.looks.splice(+i, 1);
    delete j.canvas;
    showCanvas(j);
  };
  forms.look = (f) => {
    const j = edit();
    if (!j) return;
    const { items, edit: index } = j.canvas;
    if (!items.length) return notice('Select at least one piece.');
    j.looks[index ?? j.looks.length] = { title: f.title, note: f.note, items };
    delete j.canvas;
    showCanvas(j);
    notice('Look saved to delivery.');
  };
  forms.deliver = (f) => {
    const j = edit();
    if (!j) return;
    if (j.canvas.items.length) return notice('Save the current look before sending.');
    if (!j.looks.length && !f.advice.trim()) return notice('Add a look or write advice first.');
    j.delivery = structuredClone(j.looks);
    j.message = f.advice;
    j.version++;
    j.feedback = '';
    change(j, 'Delivered');
  };
  forms.revision = (f) => {
    const j = active(false, ['Delivered']);
    if (!j) return;
    j.feedback = f.text;
    j.chat.push({ pro: false, text: 'Revision request · ' + f.text });
    change(j, 'Changes requested');
  };
  actions.complete = () => {
    const j = active(false, ['Delivered']);
    if (!j) return;
    change(j, 'Completed', 'looks');
    $('.screen').scrollTop = $('.screen').scrollHeight;
  };
  forms.review = (f) => {
    const j = active(false, ['Completed']);
    if (!j || j.rating) return;
    j.rating = Number(f.rating);
    j.review = f.text;
    show(view(j, 'looks'), true);
    notice('Review added to the demo profile.');
  };
  const snapshot = (j, i) => ({ ...j.delivery[i], ref: j.id + '-' + j.version + '-' + i, owner: j.owner });
  actions.saveLook = (i) => {
    const j = currentJob(),
      l = snapshot(j, +i);
    if (!db.saved.some((o) => o.ref === l.ref)) db.saved.push(l);
    show(view(j, 'looks'), true);
    notice('Saved to My Looks.');
  };
  actions.wish = (id) => {
    if (!db.wishlist.includes(id)) db.wishlist.push(id);
    show(view(currentJob(), 'looks'), true);
    notice('Saved to Wishlist.');
  };
  actions.planLook = (i) => {
    const j = currentJob();
    j.planning = +i;
    show(view(j, 'looks'), true);
  };
  forms.date = (f) => {
    const j = currentJob(),
      l = snapshot(j, j.planning);
    if (!db.planner.some((o) => o.ref === l.ref && o.date === f.date))
      db.planner.push({ ...l, date: f.date });
    delete j.planning;
    show('library/planner');
  };
  function library(tab) {
    const keys = ['looks', 'planner', 'wishlist'],
      labels = ['My Looks', 'Planner', 'Wishlist'];
    const index = Math.max(keys.indexOf(tab), 0);
    let body = '';
    if (index === 2) body = wardrobe(db.wishlist);
    else {
      const ls = index ? [...db.planner].sort((a, b) => a.date.localeCompare(b.date)) : db.saved;
      body = ls
        .map(
          (l) =>
            `<div class="look-card">${l.date ? `<div class="ey">${esc(l.date)}</div>` : ''}${finished(l.items)}<h3>${esc(l.title)}</h3><p>${titleFor(l.owner)} · ${esc(l.note)}</p></div>`,
        )
        .join('');
      if (!index)
        body += `<h3>My collection</h3><div class="gallery">${['coffee', 'look-soft-tailoring-cairo', 'look-evening-cairo'].map((id) => image(id)).join('')}</div>`;
    }
    return wrap(
      'My Atelier',
      'atelier',
      `<div class="tabs">${keys.map((k, i) => link('library/' + k, labels[i], index === i ? 'on' : '')).join('')}</div><h3>${labels[index]}</h3>${(index === 2 && !db.wishlist.length) || !body ? '<p>No saved items yet.</p>' : body}${link('orders', 'My requests', 'minor')}`,
    );
  }
  register(
    'library',
    'Looks & Planner',
    'Customer projects',
    library,
    'Review saved outfits, planned dates and shopping suggestions.',
    hint,
    'order',
  );
  return { card, person };
}
