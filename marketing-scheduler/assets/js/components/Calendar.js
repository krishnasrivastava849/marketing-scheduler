import { formatPeriodTitle } from '../utils/DateUtils.js';
import { renderMonthView } from './MonthView.js';
import { renderWeekView } from './WeekView.js';
import { renderAgendaView } from './AgendaView.js';

/**
 * ViewManager — switches between Month, Week, and Agenda views.
 */
export class ViewManager {
  render(state, visibleActivities, callbacks, totalAll = 0) {
    document.getElementById('periodTitle').textContent = formatPeriodTitle(state.mode, state.view);
    document.getElementById('resultNote').textContent = `${visibleActivities.length} shown`;

    switch (state.mode) {
      case 'week':
        renderWeekView(state, visibleActivities, callbacks, totalAll);
        break;
      case 'list':
        renderAgendaView(state, visibleActivities, callbacks, totalAll);
        break;
      case 'month':
      default:
        renderMonthView(state, visibleActivities, callbacks, totalAll);
    }
  }

  shiftPeriod(state, dir) {
    if (state.mode === 'month') {
      state.view = new Date(state.view.getFullYear(), state.view.getMonth() + dir, 1);
    } else if (state.mode === 'week') {
      const d = new Date(state.view);
      d.setDate(d.getDate() + dir * 7);
      state.view = d;
    } else {
      state.view = new Date(state.view.getFullYear(), state.view.getMonth() + dir, 1);
    }
  }
}
