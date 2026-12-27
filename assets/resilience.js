// Local, single-utility illustration. Do arithmetic in whole US gallons so
// decimal MGD subtraction cannot turn a zero margin into a small surplus.
function peakBalance(firm, other, proposed, alternate, reuse, plan) {
  const fresh = plan === 'cool' ? alternate :
    plan === 'reuse' ? (reuse === null || proposed === null ? null : Math.max(0, proposed - reuse)) :
    proposed;
  if ([firm, other, fresh].includes(null)) return null;
  return {firm, other, fresh, margin: firm - other - fresh, before: firm - other};
}

function annualBalance(delivered, returned, matched, days) {
  const mean = delivered === null ? null : delivered / days;
  const inconsistent = delivered !== null && returned !== null && returned > delivered;
  const consumed = matched && !inconsistent && returned !== null && delivered !== null ?
    delivered - returned : null;
  return {mean, inconsistent, consumed};
}

function initResilience() {
  const get = id => document.getElementById('wr-' + id);
  const root = get('controls');
  if (!root) return;
  const number = new Intl.NumberFormat('en-US', {maximumFractionDigits: 2});
  const fmt = n => number.format(n);
  const mgd = n => String(n / 1e6);
  const buttons = [...root.querySelectorAll('[data-plan]')];
  let plan = 'base';
  function gallons(id, scale = 1) {
    const input = get(id);
    const count = Math.round(input.valueAsNumber * scale);
    // Allow enough precision for sums and differences on every chart row.
    return input.value && input.validity.valid && Number.isSafeInteger(count * 2) ? count : null;
  }
  function row(period, choice) {
    const read = (key, scale) => gallons(key + '-' + period, scale);
    return peakBalance(read('firm', 1e6), read('other', 1e6), read('base'),
      read('cool'), read('reuse'), choice);
  }
  function draw(id, data, scale) {
    const node = get(id);
    const label = node.querySelector('.wr-caption span');
    const track = node.querySelector('.wr-track');
    const values = node.querySelector('small');
    track.hidden = !data;
    if (!data) {
      label.textContent = 'Unknown';
      values.textContent = 'Check missing or invalid daily inputs.';
      return;
    }
    const {firm, other, fresh, margin} = data;
    const width = n => (100 * n / scale) + '%';
    const [community, site, deficit, mark] = track.children;
    community.style.width = width(other);
    site.style.width = width(fresh);
    deficit.style.left = mark.style.left = width(firm);
    deficit.style.width = width(Math.max(0, -margin));
    label.textContent = margin === 0 ? 'No margin' :
      fmt(Math.abs(margin)) + (margin < 0 ? ' short' : ' spare');
    values.textContent = mgd(other) + ' other + ' + mgd(fresh) + ' site vs ' + mgd(firm) + ' MGD supply';
  }
  function updatePeaks() {
    const usual = row('usual', plan), dry = row('dry', plan);
    const outage = plan === 'reuse' ? row('dry', 'base') : null;
    // Hold the axis steady across plan switches, including the reuse outage.
    const scale = Math.max(1, ...['usual', 'dry'].flatMap(period =>
      ['base', 'cool', 'reuse'].map(choice => row(period, choice))).filter(Boolean)
      .map(r => Math.max(r.firm, r.other + r.fresh)));
    draw('usual', usual, scale);
    draw('dry', dry, scale);
    get('outage').hidden = plan !== 'reuse';
    if (plan === 'reuse') draw('outage', outage, scale);
    const messages = [];
    if (!dry) messages.push('Dry margin unknown. Check dependable supply and coincident demand.');
    else if (dry.before < 0)
      messages.push('Other demand alone exceeds dry supply by ' + fmt(-dry.before) + ' gal/day. Site changes alone cannot close the gap.');
    else if (dry.margin < 0)
      messages.push('Cover ' + fmt(-dry.margin) + ' gal/day on the dry peak. Check reductions or a documented alternative before adding load.');
    else if (dry.margin === 0)
      messages.push('No dry-day buffer. Test a tighter supply limit or higher community demand.');
    else messages.push('Dry peak fits. Verify supply and any restrictions.');
    if (!usual) messages.push('Usual peak unknown.');
    else if (usual.margin <= 0) messages.push('Also check the usual peak. It has no spare capacity.');
    if (plan === 'reuse') {
      if (!outage) messages.push('Fallback demand unknown.');
      else if (outage.margin <= 0) messages.push('Test an outage plan before relying on freshwater backup.');
    }
    if (plan === 'cool') messages.push('Verify heat rejection and electricity at the same load.');
    const baseline = row('dry', 'base');
    if (plan !== 'base' && baseline && dry) {
      const delta = baseline.fresh - dry.fresh;
      messages.unshift(delta === 0 ? 'No change in dry peak.' :
        fmt(Math.abs(delta)) + ' gal/day ' + (delta > 0 ? 'less' : 'more') + ' fresh water on the dry day.');
    }
    get('action').textContent = messages.join(' ');
  }
  function updateYear() {
    const read = key => gallons(key, 1e6);
    const delivery = read('delivered'), source = read('withdrawn'), pledge = read('pledged');
    const {mean, inconsistent, consumed} = annualBalance(delivery, read('returned'),
      get('matched').checked, Number(get('days').value));
    const result = [source === null ? 'Withdrawal unknown.' : 'Source withdrawal ' + fmt(source) + ' gal.'];
    if (mean === null) result.push('Delivery unknown.');
    else result.push('Site mean ' + (mean > 0 && mean < 0.01 ? 'under 0.01' : fmt(mean)) + ' gal/day.');
    if (inconsistent) result.push('Returns exceed delivery. Reconcile the meters.');
    result.push(consumed === null ? 'Site consumption unknown.' : 'Estimated site consumption ' + fmt(consumed) + ' gal.');
    result.push(pledge === null ? 'Pledge unknown.' : 'Separate pledge ' + fmt(pledge) + ' gal. No credit applied.');
    get('ledger').textContent = result.join(' ');
  }
  buttons.forEach(button => button.addEventListener('click', () => {
    plan = button.dataset.plan;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    updatePeaks();
  }));
  get('edit').addEventListener('input', () => {
    get('basis').textContent = 'Edited model';
    updatePeaks();
  });
  function resetPeaks(clear) {
    get('edit').querySelectorAll('input').forEach(el => { el.value = clear ? '' : el.defaultValue; });
    get('basis').textContent = clear ? 'Custom model' : 'Example';
    buttons[0].click();
  }
  get('view').addEventListener('click', () => {
    get('edit').open = false;
    const selected = buttons.find(button => button.dataset.plan === plan);
    selected.focus({preventScroll:true});
    root.scrollIntoView({block:'start'});
  });
  get('reset').addEventListener('click', () => resetPeaks(false));
  get('clear').addEventListener('click', () => resetPeaks(true));
  get('annual').addEventListener('input', event => {
    if (['wr-delivered', 'wr-returned', 'wr-days'].includes(event.target.id)) get('matched').checked = false;
    updateYear();
  });
  get('year-reset').addEventListener('click', () => {
    get('annual').querySelectorAll('input[type=number]').forEach(el => { el.value = el.defaultValue; });
    get('matched').checked = true;
    get('days').selectedIndex = 0;
    updateYear();
  });
  // On a phone, keep the comparison directly under the sticky navigation
  // when opening the guide from the top of Overview.
  const panel = root.closest('details');
  panel.addEventListener('toggle', () => {
    if (panel.open && !panel.querySelector('details[open]') &&
        panel.getBoundingClientRect().top > window.innerHeight / 3) {
      panel.scrollIntoView({block:'start'});
    }
  });
  resetPeaks(false);
  updateYear();
  get('example').hidden = true;
  root.hidden = false;
}
initResilience();
