<file name=index.html path=/Users/jackymoon/Documents/GitHub/adhd-map>
<!-- Plan Builder section -->
<h2>Plan Builder <span class="plan-header-actions"><button class="ghost compact-action" onclick="addPlanItem()">Add item</button><button class="compact-action" onclick="applyPlanToToday()">Apply plan to Today</button></span></h2>
<div class="plan-list" id="planList"></div>
<!-- Removed the old bottom-only Apply plan to Today button if it existed -->
</file>

<file name=css/app.css path=/Users/jackymoon/Documents/GitHub/adhd-map>
.plan-header-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.plan-header-actions button{width:auto}
</file>

<file name=js/app.js path=/Users/jackymoon/Documents/GitHub/adhd-map>
...
// At the bottom or appropriate place where functions are defined or imported

Object.assign(window, {
  applyPlanToToday,
  addPlanItem,
  buildTodayFromDump,
  startTimer,
  pauseTimer,
  resetTimer,
  completeItem,
  editNow,
  addProcessPrompt,
  addErrandPrompt,
  resetErrands,
  setTrainingPrompt,
  clearAttention,
  resetTodayOnly,
  completeDay,
  showTab,
  render,
  seedDefaults,
  resetAll,
  clearForm,
  installApp,
  exportData
});
</file>

<file name=js/today.js path=/Users/jackymoon/Documents/GitHub/adhd-map>
export function applyPlanToToday() {
  if (!window.today) return;
  const plan = window.plan || {};
  const plannedItems = plan.items || [];
  if (!Array.isArray(plannedItems) || plannedItems.length === 0) return;

  // Initialize arrays if missing
  if (!Array.isArray(window.today.processes)) window.today.processes = [];
  if (!Array.isArray(window.today.errands)) window.today.errands = [];
  if (!Array.isArray(window.today.later)) window.today.later = [];
  if (!Array.isArray(window.today.waiting)) window.today.waiting = [];

  // Move first action item into Right Now card
  const firstActionIndex = plannedItems.findIndex(item => item.type === 'action');
  if (firstActionIndex !== -1) {
    const [actionItem] = plannedItems.splice(firstActionIndex, 1);
    window.today.rightNow = actionItem;
  }

  // Move running items into today.processes
  const runningItems = plannedItems.filter(item => item.type === 'running');
  window.today.processes.push(...runningItems);
  // Remove running items from plan items
  plannedItems = plannedItems.filter(item => item.type !== 'running');

  // Move errand items into today.errands
  const errandItems = plannedItems.filter(item => item.type === 'errand');
  window.today.errands.push(...errandItems);
  // Remove errand items from plan items
  plannedItems = plannedItems.filter(item => item.type !== 'errand');

  // Append later items to later array
  const laterItems = plannedItems.filter(item => item.type === 'later');
  window.today.later.push(...laterItems);
  // Remove later items from plan items
  plannedItems = plannedItems.filter(item => item.type !== 'later');

  // Preserve or move waiting items without crashing
  const waitingItems = plannedItems.filter(item => item.type === 'waiting');
  window.today.waiting.push(...waitingItems);
  // Remove waiting items from plan items
  plannedItems = plannedItems.filter(item => item.type !== 'waiting');

  // Optionally, remove moved items from the plan's items array
  // or leave it as is depending on app logic.

  if (typeof saveToday === 'function') saveToday();
  if (typeof renderToday === 'function') renderToday();
}
</file>
