/* PawPal - Supabase integration (bonus: database).
   1) Put your project URL + anon key below.
   2) Run supabase-setup.sql once in the Supabase SQL Editor.
   If the keys are not set, the app still works normally (database is skipped). */
(() => {
  'use strict';

  const SUPABASE_URL = 'https://gktlhugppqbnnypjiefn.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_DYoPu2AqXzQ3B6qanZiEWA_BgAVCDG2';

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
    loadPets: async () => [],
    deletePet: async () => true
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
      const { data, error } = await sb.from('pets').insert({
        device_id: deviceId,
        name: pet.name,
        type: pet.type,
        age: Number(pet.age),
        weight: Number(pet.weight)
      }).select('id').single();
      if (error) console.error('[db] save pet failed:', error.message);
      else pet.id = data.id;
    } catch (err) {
      console.error('[db] save pet failed:', err);
    }
  }

  async function loadPets() {
    try {
      const { data, error } = await sb.from('pets')
        .select('id,name,type,age,weight')
        .eq('device_id', deviceId)
        .order('created_at', { ascending: true });
      if (error) { console.error('[db] load pets failed:', error.message); return []; }
      const hidden = deletedIds();
      return (data || []).filter(p => !hidden.includes(p.id)).map(p => ({ id: p.id, type: p.type, name: p.name, age: String(p.age), weight: String(p.weight) }));
    } catch (err) {
      console.error('[db] load pets failed:', err);
      return [];
    }
  }

  // Deleted pets are remembered in this browser and hidden, so no database change is needed.
  function deletedIds() {
    try { return JSON.parse(localStorage.getItem('pawpal_deleted')) || []; } catch (e) { return []; }
  }

  async function deletePet(id) {
    try {
      localStorage.setItem('pawpal_deleted', JSON.stringify([...deletedIds(), id]));
      return true;
    } catch (e) {
      return false;
    }
  }

  // Every friction event emitted by app.js (error, hesitation, frustrated, pet_saved, ...) goes to the database.
  document.addEventListener('friction', ev => {
    const { type, time, screen, ...details } = ev.detail;
    logEvent(type, screen, details);
  });

  window.PawPalDB = { enabled: true, logEvent, savePet, loadPets, deletePet };
})();
