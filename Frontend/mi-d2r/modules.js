export const MODULE_TITLES = Object.freeze({
  'env-001': Object.freeze({es:'Fábrica Automatizada', en:'Automated Factory'}),
  'env-002': Object.freeze({es:'Instrumentación de Campo', en:'Field Instrumentation'}),
  'env-003': Object.freeze({es:'Comunicaciones y Redes Industriales', en:'Industrial Communications & Networks'}),
  'env-004': Object.freeze({es:'Sistemas eléctricos industriales', en:'Industrial Electrical Systems'}),
  'inspection-cell': Object.freeze({es:'Célula de Inspección', en:'Inspection Cell'}),
  'cobot-palletizing': Object.freeze({es:'Cobot de Paletizado', en:'Cobot Palletizing'})
});

export const CERTIFICATE_BUCKET = 'd2r-certificates';
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
export function certificateFile(userId, certificateId) {
  if (!uuid.test(userId) || !uuid.test(certificateId)) throw new Error('Invalid certificate identifier');
  return userId + '/' + certificateId + '.pdf';
}
export function moduleTitle(sku, language) {
  return Object.hasOwn(MODULE_TITLES, sku) ? MODULE_TITLES[sku][language] : sku;
}
