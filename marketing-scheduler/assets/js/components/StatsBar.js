import { esc } from '../utils/Helpers.js';
import {
  sameDay, weekRange, startOfDay, endOfDay, isOverdue, groupByDay,
} from '../utils/DateUtils.js';
import { CATEGORIES } from '../utils/Constants.js';

export function computeStats(visibleActivities, selected) {
  const today = new Date();
  const todayStart = startOfDay(today);
  const todayEnd = endOfDay(today);
  const [ws, we] = weekRange(selected || today);

  const byStatus = (s) => visibleActivities.filter((a) => a.status === s).length;
  const todayCount = visibleActivities.filter((a) => {
    const d = new Date(a.datetime);
    return d >= todayStart && d <= todayEnd;
  }).length;
  const weekCount = visibleActivities.filter((a) => {
    const d = new Date(a.datetime);
    return d >= ws && d <= we;
  }).length;
  const inProgress = visibleActivities.filter((a) =>
    ['Review', 'Approved', 'Scheduled'].includes(a.status),
  ).length;
  const overdue = visibleActivities.filter(isOverdue).length;

  const campaigns = new Set(visibleActivities.map((a) => a.campaign).filter(Boolean)).size;
  const posts = visibleActivities.filter((a) => a.category === 'Post').length;
  const blogs = visibleActivities.filter((a) => a.category === 'Blog').length;
  const ads = visibleActivities.filter((a) => a.category === 'Ad').length;
  const emails = visibleActivities.filter((a) => ['Email', 'Newsletter'].includes(a.category)).length;
  const webinars = visibleActivities.filter((a) => a.category === 'Webinar').length;

  return [
    { k: visibleActivities.length, l: 'Total', c: 'var(--brand)' },
    { k: todayCount, l: 'Today', c: 'var(--blue)' },
    { k: weekCount, l: 'This week', c: 'var(--purple)' },
    { k: byStatus('Published'), l: 'Completed', c: 'var(--green)' },
    { k: inProgress, l: 'In progress', c: 'var(--yellow)' },
    { k: overdue, l: 'Overdue', c: 'var(--red)', overdue: true },
    { k: campaigns, l: 'Campaigns', c: 'var(--brand)' },
    { k: posts, l: 'Posts', c: 'var(--blue)' },
    { k: blogs, l: 'Blogs', c: 'var(--c-Blog)' },
    { k: ads, l: 'Ads', c: 'var(--c-Ad)' },
    { k: emails, l: 'Emails', c: 'var(--c-Email)' },
    { k: webinars, l: 'Webinars', c: 'var(--c-Webinar)' },
  ];
}

export function renderStatsBar(stats) {
  const el = document.getElementById('stats');
  el.innerHTML = stats.map((i) =>
    `<div class="stat${i.overdue ? ' overdue' : ''}">
      <span class="sd" style="background:${i.c}"></span>
      <span class="k" style="color:${i.c}">${i.k}</span>
      <span class="l">${esc(i.l)}</span>
    </div>`,
  ).join('');
}

export function getHeatLevel(count) {
  if (count === 0) return 0;
  if (count <= 1) return 1;
  if (count <= 2) return 2;
  if (count <= 4) return 3;
  if (count <= 6) return 4;
  return 5;
}

export { sameDay, weekRange, groupByDay, CATEGORIES, esc };
