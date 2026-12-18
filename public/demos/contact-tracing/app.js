import { questions } from './questions.js';

const workspace = document.querySelector('#workspace');
const types = ['Офис ACME', 'Визит к клиенту', 'Приглашение гостя'];
const offices = ['Северный офис', 'Южный офис'];
const guests = ['Ян Лунов', 'Ива Зорина'];
const clients = ['Бюро «Контур линий»', 'Студия «Тихий сад»'];
const employee = 'Мира Ветрова';
const now = new Date();
function dateOffset(days) {
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
}
const today = dateOffset(0);
const entries = [{ person: guests[1], place: offices[0], date: today, status: 'Зарегистрирован', type: types[2] }];
let step, draft;

function reset() {
  draft = { type: types[0], office: offices[0], guest: guests[0], client: clients[0], date: today, agreed: false, answers: {} };
  show('booking');
}

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function heading(title, progress) {
  workspace.replaceChildren();
  if (progress) workspace.append(element('small', progress));
  const h = element('h2', title);
  h.id = 'heading';
  h.tabIndex = -1;
  workspace.append(h);
  h.focus({preventScroll:true});
}

function select(form, label, values, current, onChange, required = true) {
  const field = element('label', label);
  const control = document.createElement('select');
  for (const value of values) control.add(new Option(value || 'Выберите ответ', value));
  control.value = current;
  control.required = required;
  control.onchange = () => onChange(control.value);
  field.append(control);
  form.append(field);
}

function form(next, back, action) {
  const node = document.createElement('form');
  const buttons = element('div','');
  buttons.className = 'phl-actions';
  if (back) {
    const b = element('button','Назад');
    b.type = 'button';
    b.onclick = () => show(back);
    buttons.append(b);
  }
  const submit = element('button', action || 'Далее');
  submit.className = 'phl-primary';
  buttons.append(submit);
  node.onsubmit = e => { e.preventDefault(); next(); };
  workspace.append(node,buttons);
  node.id = 'visit-form';
  submit.setAttribute('form', node.id);
  return node;
}

function summary() {
  return {
    person: draft.type === types[2] ? draft.guest : employee,
    place: draft.type === types[1] ? draft.client : draft.office,
    type: draft.type, date: draft.date,
    status: draft.type !== types[2] && Object.values(draft.answers).includes('Да') ? 'Посещение отложено' : 'Зарегистрирован'
  };
}

function show(next) {
  step = next;
  document.querySelector('#new').setAttribute('aria-current',step === 'list' ? 'false' : 'page');
  document.querySelector('#list').setAttribute('aria-current',step === 'list' ? 'page' : 'false');
  if (step === 'booking') {
    heading('Добро пожаловать в офис','Регистрация сотрудника');
    workspace.append(element('p','Выберите день посещения. Заявки открыты на четыре дня, пока на площадке есть свободные места.'));
    const f = form(() => {
      entries.unshift(summary());
      show('done');
    },null,'Зарегистрировать визит');
    const field = element('label','Дата посещения');
    const control = document.createElement('input');
    control.type = 'date';
    control.min = today;
    control.max = dateOffset(3);
    control.value = draft.date;
    control.required = true;
    const availability = element('p','');
    availability.setAttribute('aria-live','polite');
    const update = () => {
      draft.date = control.value;
      const booked = entries.filter(entry => entry.date === draft.date && entry.place === offices[0] && entry.status === 'Зарегистрирован');
      const remaining = Math.max(0, 3 - booked.length - (draft.date === dateOffset(2) ? 3 : 0));
      const duplicate = booked.some(entry => entry.person === employee);
      control.setCustomValidity(!remaining ? 'Выберите день со свободными местами' : duplicate ? 'На эту дату уже есть заявка' : '');
      availability.textContent = offices[0]+' · '+(duplicate ? 'Вы уже зарегистрированы' : 'Свободных мест: '+remaining);
    };
    control.oninput = update;
    update();
    field.append(control);
    f.append(field,availability);
    const expanded = element('button','Заполнить расширенную анкету');
    expanded.onclick = () => { draft.date = today; show('intro'); };
    workspace.querySelector('.phl-actions').append(expanded);
  } else if (step === 'intro') {
    heading('Перед посещением','Анкета посетителя');
    workspace.append(element('p','Выберите, кто и куда планирует визит. Для сотрудника портал откроет декларацию, для гостя — регистрацию по приглашению.'));
    const f = form(() => show('visit'));
    const label = element('label','Я заполняю учебную анкету с вымышленными данными');
    const check = document.createElement('input');
    check.type = 'checkbox';
    check.required = true;
    check.checked = draft.agreed;
    check.onchange = () => { draft.agreed = check.checked; };
    label.prepend(check);
    f.append(label);
  } else if (step === 'visit') {
    heading('Параметры визита','Анкета посетителя');
    const f = form(() => show(draft.type === types[2] ? 'review' : 'health'),'intro');
    select(f,'Тип визита',types,draft.type,value => { draft.type=value; show('visit'); });
    if (draft.type === types[2]) select(f,'Приглашённый гость',guests,draft.guest,value => { draft.guest=value; });
    if (draft.type === types[1]) select(f,'Организация клиента',clients,draft.client,value => { draft.client=value; });
    else select(f,'Рабочая площадка',offices,draft.office,value => { draft.office=value; });
    const label = element('label','Дата посещения');
    const date = document.createElement('input');
    date.type = 'date'; date.min = today; date.required = true; date.value = draft.date;
    date.oninput = () => { draft.date = date.value; };
    label.append(date); f.append(label);
  } else if (step === 'health') {
    heading('Декларация сотрудника','Анкета посетителя');
    workspace.append(element('p','Ответьте от имени вымышленного персонажа.'));
    const f = form(() => show('review'),'visit');
    for (const {key,text} of questions) select(f,text,['','Нет','Да'],draft.answers[key] || '',value => { draft.answers[key]=value; });
  } else if (step === 'review') {
    heading('Проверка заявки','Анкета посетителя');
    const record = summary();
    const details = document.createElement('dl');
    for (const [label,value] of [['Посетитель',record.person],['Тип визита',record.type],['Место',record.place],['Дата',record.date],['Статус после отправки',record.status]]) details.append(element('dt',label),element('dd',value));
    workspace.append(details);
    form(() => { entries.unshift(record); show('done'); },draft.type === types[2] ? 'visit' : 'health','Сохранить заявку');
  } else if (step === 'done') {
    heading('Заявка сохранена','Регистрация завершена');
    workspace.append(element('p',entries[0].person+' · '+entries[0].status));
    form(() => show('list'),null,'Открыть журнал');
  } else {
    heading('Журнал посещений','Список SharePoint');
    for (const entry of entries) {
      const row = element('div','');
      row.className = 'phl-entry';
      row.append(element('strong',entry.person+' · '+entry.place),element('span',entry.date+' · '+entry.type+' · '+entry.status));
      workspace.append(row);
    }
  }
}

document.querySelector('#new').onclick = reset;
document.querySelector('#list').onclick = () => show('list');
reset();
