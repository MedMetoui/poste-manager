const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const state = { total: 0, delivered: 0, transit: 0, activity: [], lastResult: null };

function toast(message, type = '') {
  const el = $('#toast'); el.textContent = message; el.className = `toast show ${type}`;
  clearTimeout(toast.timer); toast.timer = setTimeout(() => { el.className = 'toast'; }, 3800);
}
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function navigate(page) {
  $$('.page').forEach(el => el.classList.toggle('active-page', el.id === `page-${page}`));
  $$('.nav-item').forEach(el => el.classList.toggle('active', el.dataset.page === page));
  const label = ({dashboard:'Dashboard','new-shipment':'New shipment',tracking:'Track shipment',bordereau:'Bordereau'})[page] || 'Dashboard';
  $('#breadcrumbTitle').textContent = label; $('#sidebar').classList.remove('open'); window.scrollTo({top:0,behavior:'smooth'});
}
$$('[data-page]').forEach(button => button.addEventListener('click', () => navigate(button.dataset.page)));
$$('[data-go]').forEach(button => button.addEventListener('click', () => navigate(button.dataset.go)));
$('#mobileMenu').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
$('#todayLabel').textContent = new Intl.DateTimeFormat(undefined,{weekday:'short',month:'short',day:'numeric',year:'numeric'}).format(new Date());
$('#year').textContent = new Date().getFullYear();

function updateStats() {
  $('#totalCount').textContent = state.total;
  $('#deliveredCount').textContent = state.delivered;
  $('#transitCount').textContent = state.transit;
  const area = $('#recentActivity');
  if (!state.activity.length) return;
  area.className = 'activity-list';
  area.innerHTML = state.activity.slice(0,5).map(item => `<div class="quick-action"><span class="quick-icon">${item.icon}</span><span><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.detail)} · ${escapeHtml(item.time)}</small></span><b>✓</b></div>`).join('');
}
function addActivity(icon,title,detail) {
  state.activity.unshift({icon,title,detail,time:new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})});
  updateStats();
}
function setLoading(button, loading, label) {
  if (loading) { button.dataset.original = button.innerHTML; button.disabled = true; button.textContent = label || 'Working…'; }
  else { button.disabled = false; button.innerHTML = button.dataset.original || label; }
}
async function apiRequest(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { 'Content-Type':'application/json', ...(options.headers || {}) } });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.success === false) {
    const detail = payload.details ? ` — ${typeof payload.details === 'string' ? payload.details : JSON.stringify(payload.details)}` : '';
    throw new Error((payload.message || `Request failed (${response.status})`) + detail);
  }
  return payload.data;
}

let pieceCounter = 0;
function addPiece(values = {}) {
  pieceCounter++;
  const row = document.createElement('div'); row.className = 'piece-row'; row.dataset.piece = String(pieceCounter);
  const fields = [ ['depthEst','Depth (cm)',values.depthEst ?? 40], ['heightEst','Height (cm)',values.heightEst ?? 40], ['weightEst','Weight (kg)',values.weightEst ?? 0.1], ['widthEst','Width (cm)',values.widthEst ?? 0] ];
  row.innerHTML = fields.map(([name,label,value]) => `<label class="field">${label}<input type="number" min="0" step="0.001" name="${name}" value="${value}" required /></label>`).join('') + '<button type="button" class="remove-piece" aria-label="Remove package">×</button>';
  row.querySelector('.remove-piece').addEventListener('click', () => { if ($$('.piece-row').length === 1) return toast('At least one package is required.', 'error'); row.remove(); updateSummary(); });
  $('#piecesList').append(row); updateSummary();
}
$('#addPiece').addEventListener('click', () => addPiece({depthEst:10,heightEst:10,weightEst:10,widthEst:0}));
addPiece({depthEst:40,heightEst:40,weightEst:0.1,widthEst:0});
addPiece({depthEst:10,heightEst:10,weightEst:10,widthEst:0});
function updateSummary() {
  const form = $('#shipmentForm'); const data = new FormData(form);
  $('#summaryService').textContent = data.get('codeService') || '—';
  $('#summaryPieces').textContent = $$('.piece-row').length;
  $('#summaryCountry').textContent = data.get('countryName') || '—';
  $('#summaryInsurance').textContent = form.elements.hasInsurance.checked ? 'Yes' : 'No';
}
$('#shipmentForm').addEventListener('input', updateSummary);
$('#shipmentForm').addEventListener('change', updateSummary);

function buildShipmentPayload(form) {
  const d = new FormData(form); const value = name => d.get(name) || '';
  const checked = name => form.elements[name].checked;
  const num = (name, fallback = 0) => { const v = value(name); return v === '' ? fallback : Number(v); };
  const pieces = $$('.piece-row').map(row => ({
    depthEst: Number($('[name="depthEst"]',row).value),
    heightEst: Number($('[name="heightEst"]',row).value),
    weightEst: Number($('[name="weightEst"]',row).value),
    widthEst: Number($('[name="widthEst"]',row).value)
  }));
  const cashAmount = value('cashDeliveryAmount');
  const smsTel = value('smsTelNumber');
  return {
    adressDeliveryShipment: {
      addressLine1:value('addressLine1'), companyName:value('companyName'), city:value('city'), state:value('state'),
      postalCode:value('postalCode'), countryCode:value('countryCode').toUpperCase(), countryName:value('countryName'),
      personName:value('recipientName'), phoneNumber:value('recipientPhone'), departement:value('destDepartment')
    },
    adressShipperShipment: {
      email:value('shipperEmail'), faxNumber:value('faxNumber'), personName:value('shipperName'),
      phoneNumber:value('shipperPhone'), departement:value('shipperDepartment'),
      gsmNumber:value('gsmNumber') === '' ? null : Number(value('gsmNumber'))
    },
    assuranceAmount:num('assuranceAmount'), cashDeliveryAmount:cashAmount === '' ? null : Number(cashAmount),
    cashOnDelivery:checked('cashOnDelivery'), hasInsurance:checked('hasInsurance'), codeService:value('codeService'),
    description:value('description'), destDepartment:value('destDepartment'),
    dutyDeclaration: {
      comments:value('customsComments'), currency:value('currency'),
      dutyDeclarationAnnexed:[{idDocument:'Certificat d\'origine',nameDocument:'Certificat d\'origine',referenceDocCode:'CRT'}],
      dutyDeclarationLineDutyDeclarations:[{
        codeHS:value('codeHS'),description:value('itemDescription'),descriptionHS:value('itemDescription'),
        netWeight:num('netWeight'),originCountry:value('originCountry'),quantity:num('quantity')
      }],
      handlingCode:value('handlingCode'),incoterms:value('incoterms'),invoiceType:value('invoiceType'),
      natureCode:value('natureCode'),numberInvoice:value('numberInvoice'),operatingRegime:value('operatingRegime'),
      paymentsTerms:value('paymentsTerms'),refBancaire:value('refBancaire')
    },
    numberPiece:pieces.length, packageType:value('packageType'), pieces,
    returnDocOption:checked('returnDocOption'), returnOption:checked('returnOption'),
    returnRecipt:checked('returnRecipt'), shipmentInterSite:checked('shipmentInterSite'),
    smsNotification:checked('smsNotification'), smsTelNumber:smsTel || null
  };
}
$('#shipmentForm').addEventListener('submit', async event => {
  event.preventDefault(); const form = event.currentTarget; if (!form.reportValidity()) return;
  const button = $('#submitShipment'); setLoading(button,true,'Sending shipment…');
  try {
    const payload = buildShipmentPayload(form);
    const result = await apiRequest('/api/shipment',{method:'POST',body:JSON.stringify(payload)});
    state.total++; updateStats(); addActivity('＋','Shipment created',`Service ${payload.codeService}`);
    renderJsonResult($('#trackingResult'), 'Shipment created successfully', result);
    toast('Shipment request completed successfully.','success');
    const resultArea = $('#trackingResult'); resultArea.scrollIntoView({behavior:'smooth',block:'start'});
  } catch(error) { toast(error.message,'error'); }
  finally { setLoading(button,false); }
});

function renderJsonResult(container,title,data) {
  container.innerHTML = `<article class="result-card"><div class="result-head"><div><h2>${escapeHtml(title)}</h2><p>Response returned by Poste Tunisienne.</p></div><span class="result-badge">Success</span></div><div class="result-actions"><button class="copy-button" type="button">Copy JSON</button></div><pre class="json-view"></pre></article>`;
  const pre = $('.json-view',container); pre.textContent = JSON.stringify(data,null,2);
  $('.copy-button',container).addEventListener('click', async () => { try { await navigator.clipboard.writeText(pre.textContent); toast('JSON copied to clipboard.','success'); } catch { toast('Clipboard access is not available.','error'); } });
}
function getEvents(data) {
  if (Array.isArray(data?.Events)) return data.Events;
  if (Array.isArray(data?.events)) return data.events;
  if (Array.isArray(data?.data?.Events)) return data.data.Events;
  return null;
}
function renderTracking(data, number) {
  const container = $('#trackingResult'); const events = getEvents(data);
  const delivered = events?.some(e => /livraison|delivered/i.test(e.evt_info || e.status || '')) || false;
  if (delivered) state.delivered++; else if (events?.length) state.transit++;
  updateStats();
  if (!events) return renderJsonResult(container,'Tracking response',data);
  const shipmentId = data.ShipmentID || data.shipmentId || '—';
  const pieceId = data.PieceID || data.pieceId || number;
  container.innerHTML = `<article class="result-card"><div class="result-head"><div><h2>Tracking history</h2><p>Piece ID: <strong>${escapeHtml(pieceId)}</strong> · Shipment ID: ${escapeHtml(shipmentId)}</p></div><span class="result-badge">${delivered?'Delivered':'Events found'}</span></div><div class="timeline">${events.map(event => { const date = event.evt_date ? new Date(event.evt_date).toLocaleString() : 'Date unavailable'; return `<div class="timeline-item"><span class="timeline-marker"></span><div><div class="timeline-title">${escapeHtml(event.evt_info || event.status || 'Shipment event')}</div><div class="timeline-meta">${escapeHtml(date)}${event.office ? ` · ${escapeHtml(event.office)}` : ''}</div>${event.signataire ? `<div class="timeline-meta">Signed by: ${escapeHtml(event.signataire)}</div>` : ''}${event.raison ? `<div class="timeline-meta">Reason: ${escapeHtml(event.raison)}</div>` : ''}</div></div>`; }).join('')}</div><div class="result-actions"><button class="copy-button" type="button">Copy raw response</button></div><pre class="json-view" hidden>${escapeHtml(JSON.stringify(data,null,2))}</pre></article>`;
  $('.copy-button',container).addEventListener('click', async () => { try { await navigator.clipboard.writeText(JSON.stringify(data,null,2)); toast('Tracking response copied.','success'); } catch { toast('Clipboard access is not available.','error'); } });
}
$('#trackingForm').addEventListener('submit', async event => {
  event.preventDefault(); const form=event.currentTarget; const number=form.elements.trackingNumber.value.trim(); const button=$('button[type="submit"]',form); setLoading(button,true,'Searching…');
  try { const data=await apiRequest(`/api/track?num=${encodeURIComponent(number)}`); renderTracking(data,number); addActivity('⌖','Shipment tracked',number); $('#trackingResult').scrollIntoView({behavior:'smooth',block:'start'}); toast('Tracking information loaded.','success'); }
  catch(error) { toast(error.message,'error'); $('#trackingResult').innerHTML=''; }
  finally { setLoading(button,false); }
});
$('#bordereauForm').addEventListener('submit', async event => {
  event.preventDefault(); const form=event.currentTarget; const id=form.elements.pieceId.value.trim(); const button=$('button[type="submit"]',form); setLoading(button,true,'Retrieving…');
  try { const data=await apiRequest(`/api/bordereau/${encodeURIComponent(id)}`); renderJsonResult($('#bordereauResult'),'Bordereau retrieved',data); addActivity('▤','Bordereau retrieved',id); $('#bordereauResult').scrollIntoView({behavior:'smooth',block:'start'}); toast('Bordereau information loaded.','success'); }
  catch(error) { toast(error.message,'error'); $('#bordereauResult').innerHTML=''; }
  finally { setLoading(button,false); }
});
$('#checkConnection').addEventListener('click', async () => {
  try { await apiRequest('/api/health'); $('#apiStatus').textContent='Ready'; $('#apiStatusNote').textContent='App server is responding'; toast('Poste Manager server is running. This does not verify upstream API credentials.','success'); }
  catch(error) { $('#apiStatus').textContent='Offline'; $('#apiStatusNote').textContent='Server unavailable'; toast(error.message,'error'); }
});
updateSummary();
