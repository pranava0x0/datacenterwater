(() => {
  const root = document.getElementById('rights');
  const find = selector => root.querySelector(selector);
  const cards = [...root.querySelectorAll('.dr-card')];
  const first = find('#dr-first'), second = find('#dr-second');
  const access = find('#dr-access'), route = find('#dr-route');
  const grid = find('.dr-map'), results = find('.dr-results');
  const codeOf = card => card.id.slice(7);
  const layout = [
    '              ME',
    'WA ID MT ND MN WI MI    VT NH',
    'OR NV WY SD IA IL IN OH PA NY MA',
    'CA UT CO NE MO KY WV VA MD NJ CT RI',
    'AZ NM KS AR TN NC SC DE',
    '    OK LA MS AL GA',
    'AK HI TX FL'
  ];
  const positions = new Map();
  layout.forEach((line, row) => line.trim().split(/ +/).forEach((code, col) => {
    const offsets = [[11], [0,1,2,3,4,5,6,9,10], [], [], [1,2,3,4,5,6,7,9], [3,4,5,6,7], [0,1,3,8]];
    positions.set(code, [row + 1, (offsets[row][col] ?? col) + 1]);
  }));

  function display() {
    if (first.value === second.value) second.value = '';
    for (const option of second.options) option.disabled = option.value === first.value;
    for (const card of cards) {
      const code = codeOf(card);
      card.hidden = code !== first.value && code !== second.value;
      if (code === first.value) results.prepend(card);
    }
    results.classList.toggle('dr-pair', !!second.value);
    for (const button of grid.children) {
      button.setAttribute('aria-pressed', String(button.value === first.value));
    }
  }
  function filter() {
    let count = 0;
    for (const [i, button] of [...grid.children].entries()) {
      const data = cards[i].dataset;
      const match = (!access.value || data.access === access.value) &&
                    (!route.value || data.route === route.value);
      button.disabled = !match;
      if (match) count++;
    }
    find('#dr-count').textContent = count ? count + ' of 50 states. Pick a highlighted state to review.' :
      'No matching profiles. Clear one or both filters.';
  }
  for (const card of cards) {
    const code = codeOf(card);
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = button.value = code;
    button.title = card.querySelector('h3').textContent;
    button.setAttribute('aria-label', button.title);
    const [row, col] = positions.get(code);
    button.style.setProperty('--row', row);
    button.style.setProperty('--col', col);
    button.addEventListener('click', () => {
      first.value = code;
      display();
      find('.dr-browse').open = false;
      first.focus();
    });
    grid.append(button);
    card.addEventListener('showstate', () => { first.value = code; display(); });
  }
  for (const button of find('.dr-examples').querySelectorAll('button')) {
    button.addEventListener('click', () => {
      first.value = button.value;
      display();
      find('.dr-examples').open = false;
      const section = find('#rights-' + button.value + ' .dr-evidence');
      section.tabIndex = -1;
      section.focus({preventScroll: true});
      section.scrollIntoView({block: 'start'});
    });
  }
  for (const draft of root.querySelectorAll('.dr-draft')) {
    const copy = draft.querySelector('button');
    const area = draft.querySelector('textarea');
    const status = draft.querySelector('output');
    copy.hidden = false;
    area.addEventListener('input', () => { status.textContent = ''; });
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(area.value);
        status.textContent = 'Draft copied.';
      } catch {
        area.focus();
        area.select();
        status.textContent = 'Text selected. Use your device’s copy command.';
      }
    });
  }
  first.addEventListener('change', display);
  second.addEventListener('change', display);
  access.addEventListener('change', filter);
  route.addEventListener('change', filter);
  find('#dr-reset').addEventListener('click', () => { access.value = route.value = ''; filter(); });
  first.value = cards.find(c => '#' + c.id === location.hash)?.id.slice(7) || 'VA';
  display();
  filter();
  find('.dr-controls').hidden = false;

  for (const directory of root.querySelectorAll('.dr-directory')) {
    const controls = directory.querySelector('.dr-filters');
    const query = controls.querySelector('input');
    const topic = controls.querySelector('select');
    const entries = [...directory.querySelectorAll('.dr-entry')];
    const index = entries.map(entry => ({
      entry, topics: entry.dataset.topics.split('|'),
      text: (entry.textContent + ' ' + entry.dataset.topics).toLowerCase()
    }));
    function update() {
      const words = query.value.trim().toLowerCase().split(/\s+/);
      let count = 0;
      for (const {entry, topics, text} of index) {
        entry.hidden = (topic.value && !topics.includes(topic.value)) ||
          !words.every(word => text.includes(word));
        if (!entry.hidden) count++;
      }
      controls.querySelector('output').textContent = count ?
        count + ' of ' + entries.length + ' shown' : 'No matches. Try another search.';
    }
    function reset() {
      query.value = topic.value = '';
      update();
    }
    controls.querySelector('button').addEventListener('click', reset);
    query.addEventListener('input', update);
    topic.addEventListener('change', update);
    directory.addEventListener('revealentry', reset);
    controls.hidden = false;
    update();
  }

  const composer = find('.dr-composer');
  const clauses = [...root.querySelectorAll('.dr-clause input')];
  const draftText = composer.querySelector('textarea');
  const message = composer.querySelector('output');
  const [copyDraft, clearDraft] = composer.querySelectorAll('button');
  function compose() {
    const selected = clauses.filter(box => box.checked);
    const lines = selected.map(box => {
      const card = box.closest('.dr-clause');
      return card.querySelector('summary').firstChild.textContent + '\n' +
        card.querySelector('.dr-sample p').textContent + '\nPrecedent · ' + card.querySelector('a').href;
    });
    message.textContent = lines.length ? lines.length + ' of ' + clauses.length + ' included. Replace bracketed terms.' :
      'Choose clauses above to assemble a draft.';
    draftText.value = lines.length ? 'Proposed language for local review\n\n' + lines.join('\n\n') : '';
    draftText.closest('label').hidden = copyDraft.disabled = clearDraft.disabled = !lines.length;
  }
  for (const box of clauses) {
    box.closest('label').hidden = false;
    box.addEventListener('change', compose);
  }
  clearDraft.addEventListener('click', () => {
    for (const box of clauses) box.checked = false;
    compose();
  });
  copyDraft.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(draftText.value);
      message.textContent = 'Draft copied.';
    } catch {
      draftText.focus();
      draftText.select();
      message.textContent = 'Text selected. Use your device’s copy command.';
    }
  });
  composer.hidden = false;
  compose();

  const ledger = find('.dr-ledger');
  const fields = [...ledger.querySelectorAll('input')];
  const [example, reset] = ledger.querySelectorAll('button');
  const answer = ledger.querySelector('output');
  const initial = answer.textContent;
  const format = n => n.toLocaleString('en-US', {maximumSignificantDigits: 7});
  function calculate() {
    answer.textContent = initial;
    if (fields.some(f => !f.validity.valid)) {
      answer.textContent = 'Use nonnegative figures.';
      return;
    }
    if (fields.slice(0, 3).some(f => !f.value)) return;
    const [input, discharge, consumed, energy] = fields.map(f => f.valueAsNumber);
    const residual = input - discharge - consumed;
    const intensity = consumed * 3.785411784 / energy;
    if (!Number.isFinite(residual) || (fields[3].value && !Number.isFinite(intensity))) {
      answer.textContent = 'Check the figures and use positive IT energy or leave it blank.';
      return;
    }
    const gap = Math.abs(residual) < Number.EPSILON * Math.max(input, discharge, consumed) ? 0 : residual;
    answer.textContent = 'Residual of ' + format(gap) + ' million gallons. ' +
      (gap ? 'Check the boundary and rounding.' : 'The arithmetic agrees. Meter accuracy remains unverified.') +
      (energy ? ' Consumption intensity of ' + format(intensity) + ' L/kWh.' : '');
  }
  ledger.addEventListener('input', calculate);
  example.addEventListener('click', () => {
    fields.forEach((field, i) => { field.value = ['76.5','23.3','53.2',''][i]; });
    calculate();
  });
  reset.addEventListener('click', () => { fields.forEach(f => { f.value = ''; }); calculate(); });
})();
