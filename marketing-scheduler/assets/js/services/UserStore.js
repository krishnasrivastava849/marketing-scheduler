import { OWNERS as DEFAULT_OWNERS } from '../utils/Constants.js';

const STORAGE_KEY = 'egms_users';

let users = null;

export function loadUsers() {
  if (users) return users;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    users = raw ? JSON.parse(raw) : { ...DEFAULT_OWNERS };
  } catch {
    users = { ...DEFAULT_OWNERS };
  }
  return users;
}

export function getUsers() {
  return loadUsers();
}

export function getUserNames() {
  return Object.keys(loadUsers());
}

export function saveUsers(next) {
  users = { ...next };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
  return users;
}

export function resetUsers() {
  users = { ...DEFAULT_OWNERS };
  localStorage.removeItem(STORAGE_KEY);
  return users;
}

const PALETTE = [
  '#2563eb', '#db2777', '#0d9488', '#7c3aed', '#ca8a04', '#dc2626',
  '#ea580c', '#0891b2', '#65a30d', '#9333ea',
];

export function nextUserColor() {
  const existing = Object.values(loadUsers()).map((u) => u.color);
  return PALETTE.find((c) => !existing.includes(c)) || PALETTE[existing.length % PALETTE.length];
}

export function addUser(name, color) {
  const trimmed = name.trim();
  if (!trimmed) return { ok: false, error: 'Name is required.' };
  const all = loadUsers();
  if (all[trimmed]) return { ok: false, error: 'A user with this name already exists.' };
  all[trimmed] = { color: color || nextUserColor() };
  saveUsers(all);
  return { ok: true, name: trimmed };
}

export function updateUser(oldName, newName, color) {
  const trimmed = newName.trim();
  if (!trimmed) return { ok: false, error: 'Name is required.' };
  const all = loadUsers();
  if (!all[oldName]) return { ok: false, error: 'User not found.' };
  if (oldName !== trimmed && all[trimmed]) return { ok: false, error: 'Name already taken.' };

  const entry = { color: color || all[oldName].color };
  delete all[oldName];
  all[trimmed] = entry;
  saveUsers(all);
  return { ok: true, oldName, newName: trimmed };
}

export function removeUser(name) {
  const all = loadUsers();
  if (!all[name]) return { ok: false, error: 'User not found.' };
  if (Object.keys(all).length <= 1) return { ok: false, error: 'At least one team member is required.' };
  delete all[name];
  saveUsers(all);
  return { ok: true, name };
}

export function renameUserInActivities(activities, oldName, newName) {
  return activities.map((a) =>
    (a.owner === oldName ? { ...a, owner: newName } : a),
  );
}

export function clearUserFromActivities(activities, name, fallback) {
  return activities.map((a) =>
    (a.owner === name ? { ...a, owner: fallback } : a),
  );
}

export function countActivitiesForUser(activities, name) {
  return activities.filter((a) => a.owner === name).length;
}
