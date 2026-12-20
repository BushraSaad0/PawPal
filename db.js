/* PawPal - Supabase integration (bonus: database).
   1) Put your project URL + anon key below.
   2) Run supabase-setup.sql once in the Supabase SQL Editor.
   If the keys are not set, the app still works normally (database is skipped). */
(() => {
  'use strict';

  const SUPABASE_URL = 'PASTE_SUPABASE_URL';
  const SUPABASE_KEY = 'PASTE_SUPABASE_ANON_KEY';

  const configured = !SUPABASE_URL.startsWith('PASTE') && !SUPABASE_KEY.startsWith('PASTE');
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID()
    : 'id-' + Date.now().toString(36) + Math.random().toString(36).slice(2));

  // session_id = one browser tab visit; device_id = this browser (so each device sees its own pets)
  let sessionId, deviceId;
  try {
    sessionId = sessionStorage.getItem('pawpal_sid') || uuid();
    sessionStorage.setItem('pawpal_sid', sessionId);
    deviceId = localStorage.getItem('pawpal_did') || uuid();
    localStorage.setItem('pawpal_did', deviceId);
  } catch (e) {
    sessionId = sessionId || uuid();
    deviceId = deviceId || uuid();
  }

  const noop = {
    enabled: false,
    logEvent: async () => {},
    savePet: async () => {},
    loadPets: async () => []
  };

  if (!configured || !window.supabase) {
    if (!configured) console.warn('[db] Supabase keys not set in db.js - running without database.');
    else console.warn('[db] Supabase library failed to load - running without database.');
    window.PawPalDB = noop;
    return;
  }

  const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

  // Save one interaction/friction event. Never pass passwords or personal data in `details`.
  async function logEvent(eventType, screen, details = {}) {
    try {
      const { error } = await sb.from('interaction_logs').insert({
        session_id: sessionId,
        page: screen || null,
        event_type: eventType,
        details
      });
      if (error) console.error('[db] log failed:', error.message);
    } catch (err) {
      console.error('[db] log failed:', err);
    }
  }

  async function savePet(pet) {
    try {
      const { error } = await sb.from('pets').insert({
        device_id: deviceId,
        name: pet.name,
        type: pet.type,
        age: Number(pet.age),
        weight: Number(pet.weight)
      });
      if (error) console.error('[db] save pet failed:', error.message);
    } catch (err) {
      console.error('[db] save pet failed:', err);
    }
  }

  async function loadPets() {
    try {
      const { data, error } = await sb.from('pets')
        .select('name,type,age,weight')
        .eq('device_id', deviceId)
        .order('created_at', { ascending: true });
      if (error) { console.error('[db] load pets failed:', error.message); return []; }
      return (data || []).map(p => ({ type: p.type, name: p.name, age: String(p.age), weight: String(p.weight) }));
    } catch (err) {
      console.error('[db] load pets failed:', err);
      return [];
    }
  }

  // Every friction event emitted by app.js (error, hesitation, frustrated, pet_saved, ...) goes to the database.
  document.addEventListener('friction', ev => {
    const { type, time, screen, ...details } = ev.detail;
    logEvent(type, screen, details);
  });

  window.PawPalDB = { enabled: true, logEvent, savePet, loadPets };
})();
