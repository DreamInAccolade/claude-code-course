/** The TaskFlow board: one static page that talks to the REST API. */
export const PAGE_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>TaskFlow</title>
<style>
  :root {
    --bg: #f6f7f9; --panel: #ffffff; --line: #e4e7ec; --ink: #101828; --muted: #667085;
    --accent: #2f6fed; --accent-soft: #e8f0fe;
    --high: #d92d20; --high-soft: #fef3f2; --medium: #b54708; --medium-soft: #fffaeb;
    --low: #067647; --low-soft: #ecfdf3;
    --radius: 10px;
    font-family: "Segoe UI Variable Text", "Segoe UI", system-ui, -apple-system, sans-serif;
  }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--ink); font-size: 14px; }
  header { display: flex; align-items: center; gap: 16px; padding: 18px 32px; background: var(--panel); border-bottom: 1px solid var(--line); }
  .logo { display: flex; align-items: center; gap: 10px; font-weight: 650; font-size: 17px; letter-spacing: -0.01em; }
  .logo-mark { width: 26px; height: 26px; border-radius: 7px; background: var(--accent); display: grid; place-items: center; color: #fff; font-size: 14px; }
  .stats { display: flex; gap: 18px; margin-left: 24px; color: var(--muted); }
  .stats b { color: var(--ink); font-weight: 600; }
  .search { margin-left: auto; width: 260px; }
  input, select { font: inherit; color: inherit; border: 1px solid var(--line); border-radius: 8px; padding: 8px 10px; background: #fff; }
  input:focus, select:focus { outline: 2px solid var(--accent-soft); border-color: var(--accent); }
  main { padding: 24px 32px; }
  form.add { display: flex; gap: 8px; margin-bottom: 22px; }
  form.add input[name=title] { flex: 1; }
  button { font: inherit; border: 0; border-radius: 8px; padding: 8px 14px; cursor: pointer; }
  button.primary { background: var(--accent); color: #fff; font-weight: 600; }
  button.primary:hover { filter: brightness(0.95); }
  .board { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; align-items: start; }
  .column { background: #eef0f4; border-radius: 12px; padding: 12px; min-height: 240px; }
  .column h2 { margin: 2px 4px 12px; font-size: 13px; font-weight: 600; color: var(--muted); display: flex; justify-content: space-between; }
  .column h2 span { background: #fff; border-radius: 99px; padding: 0 8px; color: var(--ink); }
  .card { background: var(--panel); border: 1px solid var(--line); border-radius: var(--radius); padding: 12px 12px 10px; margin-bottom: 10px; box-shadow: 0 1px 2px rgba(16,24,40,.04); }
  .card .title { font-weight: 600; margin-bottom: 8px; line-height: 1.35; }
  .card.done .title { color: var(--muted); text-decoration: line-through; }
  .meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .pill { font-size: 12px; font-weight: 600; border-radius: 99px; padding: 2px 8px; }
  .pill.high { color: var(--high); background: var(--high-soft); }
  .pill.medium { color: var(--medium); background: var(--medium-soft); }
  .pill.low { color: var(--low); background: var(--low-soft); }
  .due { font-size: 12px; color: var(--muted); }
  .due.overdue { color: var(--high); font-weight: 600; }
  .actions { margin-left: auto; display: flex; gap: 4px; }
  .actions button { background: transparent; color: var(--muted); padding: 4px 8px; font-size: 12px; }
  .actions button:hover { background: var(--bg); color: var(--ink); }
  .empty { color: var(--muted); text-align: center; padding: 28px 0; font-size: 13px; }
</style>
</head>
<body>
<header>
  <div class="logo"><div class="logo-mark">✓</div>TaskFlow</div>
  <div class="stats"><div><b id="s-total">0</b> tasks</div><div><b id="s-overdue">0</b> overdue</div></div>
  <input class="search" id="q" placeholder="Search tasks" autocomplete="off">
</header>
<main>
  <form class="add" id="add">
    <input name="title" placeholder="New task title" required maxlength="200" autocomplete="off">
    <select name="priority"><option value="low">Low</option><option value="medium" selected>Medium</option><option value="high">High</option></select>
    <input name="dueDate" type="date">
    <button class="primary" type="submit">Add task</button>
  </form>
  <div class="board" id="board"></div>
</main>
<script>
const COLUMNS = [['todo', 'To do'], ['in_progress', 'In progress'], ['done', 'Done']];
const NEXT = { todo: 'in_progress', in_progress: 'done', done: 'todo' };
const NEXT_LABEL = { todo: 'Start', in_progress: 'Complete', done: 'Reopen' };
const today = new Date().toISOString().slice(0, 10);
let query = '';

async function api(path, options = {}) {
  const headers = options.body ? { 'content-type': 'application/json' } : {};
  const res = await fetch(path, { ...options, headers });
  if (!res.ok && res.status !== 204) throw new Error((await res.json()).error || res.statusText);
  return res.status === 204 ? null : res.json();
}

function esc(text) {
  return text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

function card(task) {
  const overdue = task.status !== 'done' && task.dueDate && task.dueDate < today;
  const due = task.dueDate ? '<span class="due' + (overdue ? ' overdue' : '') + '">' + (overdue ? 'Overdue · ' : 'Due ') + task.dueDate + '</span>' : '';
  return '<div class="card ' + task.status + '"><div class="title">' + esc(task.title) + '</div><div class="meta">' +
    '<span class="pill ' + task.priority + '">' + task.priority + '</span>' + due +
    '<div class="actions"><button data-move="' + task.id + '" data-to="' + NEXT[task.status] + '">' + NEXT_LABEL[task.status] + '</button>' +
    '<button data-delete="' + task.id + '">Delete</button></div></div></div>';
}

async function load() {
  const params = new URLSearchParams({ limit: '100' });
  if (query) params.set('q', query);
  const { items, total } = await api('/tasks?' + params);
  document.getElementById('s-total').textContent = total;
  document.getElementById('s-overdue').textContent = items.filter((t) => t.status !== 'done' && t.dueDate && t.dueDate < today).length;
  document.getElementById('board').innerHTML = COLUMNS.map(([status, label]) => {
    const tasks = items.filter((t) => t.status === status);
    return '<section class="column"><h2>' + label + '<span>' + tasks.length + '</span></h2>' +
      (tasks.length ? tasks.map(card).join('') : '<div class="empty">Nothing here</div>') + '</section>';
  }).join('');
}

document.getElementById('add').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.target;
  const body = { title: form.title.value.trim(), priority: form.priority.value };
  if (form.dueDate.value) body.dueDate = form.dueDate.value;
  await api('/tasks', { method: 'POST', body: JSON.stringify(body) });
  form.reset();
  form.priority.value = 'medium';
  load();
});

document.getElementById('board').addEventListener('click', async (event) => {
  const move = event.target.dataset.move;
  const del = event.target.dataset.delete;
  if (move) await api('/tasks/' + move, { method: 'PATCH', body: JSON.stringify({ status: event.target.dataset.to }) });
  if (del) await api('/tasks/' + del, { method: 'DELETE' });
  if (move || del) load();
});

let timer;
document.getElementById('q').addEventListener('input', (event) => {
  clearTimeout(timer);
  timer = setTimeout(() => { query = event.target.value.trim(); load(); }, 200);
});

load();
</script>
</body>
</html>
`;
