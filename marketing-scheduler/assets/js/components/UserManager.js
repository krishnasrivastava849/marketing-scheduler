import { esc, initials } from '../utils/Helpers.js';
import {
  getUsers, addUser, updateUser, removeUser, nextUserColor,
  countActivitiesForUser,
} from '../services/UserStore.js';

let editingUser = null;

export function openUserManager() {
  editingUser = null;
  document.getElementById('usersOverlay').classList.add('open');
  renderUserList();
  clearUserForm();
}

export function closeUserManager() {
  document.getElementById('usersOverlay').classList.remove('open');
  editingUser = null;
}

function clearUserForm() {
  document.getElementById('userFormTitle').textContent = 'Add Team Member';
  document.getElementById('userName').value = '';
  document.getElementById('userColor').value = nextUserColor();
  document.getElementById('userSaveBtn').textContent = 'Add Member';
  document.getElementById('userCancelEdit').style.display = 'none';
  document.getElementById('userFormError').textContent = '';
}

function renderUserList() {
  const users = getUsers();
  const activities = getActivitiesFn();
  const list = document.getElementById('userList');
  list.innerHTML = Object.entries(users).map(([name, { color }]) => {
    const count = countActivitiesForUser(activities, name);
    return `
      <div class="user-row" data-user="${esc(name)}">
        <span class="avatar" style="background:${esc(color)}">${initials(name)}</span>
        <div class="user-row-main">
          <div class="user-row-name">${esc(name)}</div>
          <div class="user-row-meta">${count} activit${count === 1 ? 'y' : 'ies'}</div>
        </div>
        <input type="color" class="user-color-pick" data-color-for="${esc(name)}" value="${esc(color)}" title="Change colour">
        <button type="button" class="tool-btn edit" data-edit-user="${esc(name)}" title="Edit">✎</button>
        <button type="button" class="tool-btn del" data-del-user="${esc(name)}" title="Remove">✕</button>
      </div>`;
  }).join('');

  list.querySelectorAll('[data-edit-user]').forEach((btn) => {
    btn.onclick = () => startEditUser(btn.dataset.editUser);
  });
  list.querySelectorAll('[data-del-user]').forEach((btn) => {
    btn.onclick = () => {
      if (callbacks.onDeleteUser) callbacks.onDeleteUser(btn.dataset.delUser);
    };
  });
  list.querySelectorAll('[data-color-for]').forEach((input) => {
    input.onchange = () => {
      const name = input.dataset.colorFor;
      updateUser(name, name, input.value);
      if (callbacks.onUsersChanged) callbacks.onUsersChanged();
      renderUserList();
    };
  });
}

function startEditUser(name) {
  const users = getUsers();
  const u = users[name];
  if (!u) return;
  editingUser = name;
  document.getElementById('userFormTitle').textContent = 'Edit Team Member';
  document.getElementById('userName').value = name;
  document.getElementById('userColor').value = u.color;
  document.getElementById('userSaveBtn').textContent = 'Save Changes';
  document.getElementById('userCancelEdit').style.display = 'inline-flex';
  document.getElementById('userFormError').textContent = '';
}

let callbacks = {};
let getActivitiesFn = () => [];

export function initUserManager(cbs) {
  callbacks = cbs;
  getActivitiesFn = cbs.getActivities || (() => []);

  document.getElementById('manageUsersBtn').onclick = openUserManager;
  document.getElementById('usersClose').onclick = closeUserManager;
  document.getElementById('usersOverlay').addEventListener('click', (e) => {
    if (e.target.id === 'usersOverlay') closeUserManager();
  });
  document.getElementById('userCancelEdit').onclick = () => {
    editingUser = null;
    clearUserForm();
  };
  document.getElementById('userSaveBtn').onclick = () => {
    const name = document.getElementById('userName').value.trim();
    const color = document.getElementById('userColor').value;
    const errEl = document.getElementById('userFormError');
    let result;
    if (editingUser) {
      result = updateUser(editingUser, name, color);
      if (result.ok && callbacks.onRenameUser) {
        callbacks.onRenameUser(result.oldName, result.newName);
      }
    } else {
      result = addUser(name, color);
    }
    if (!result.ok) {
      errEl.textContent = result.error;
      return;
    }
    errEl.textContent = '';
    editingUser = null;
    clearUserForm();
    if (callbacks.onUsersChanged) callbacks.onUsersChanged();
    renderUserList();
  };
}

export function refreshUserManagerList() {
  if (document.getElementById('usersOverlay').classList.contains('open')) {
    renderUserList();
  }
}

export { renderUserList };
