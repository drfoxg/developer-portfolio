import { feedbackEndpoint } from './config.js';

const form = document.querySelector('#feedback');
const submit = form.querySelector('button');
const status = document.querySelector('#feedback-status');
const fields = ['name', 'phone', 'message', 'consent'].map(name => form.elements.namedItem(name));
const fieldValue = field => field.type === 'checkbox' ? field.checked : field.value.trim();
const startedAt = form.elements.namedItem('form_started_at');
const markStart = () => { startedAt.value ||= String(Math.floor(Date.now() / 1000)); };

function showStatus(message, state = '') {
  status.textContent = message;
  status.dataset.state = state;
}

function fieldError(field, message = '') {
  const hint = document.getElementById(field.id + '-error');
  hint.textContent = message;
  hint.hidden = !message;
  if (message) field.setAttribute('aria-invalid', 'true');
  else field.removeAttribute('aria-invalid');
}

function localError(field) {
  if (field.name === 'consent' && !field.checked) return 'Подтвердите согласие на обработку данных.';
  if (field.name === 'phone') {
    const phone = field.value.trim();
    if (!phone) return 'Укажите номер телефона.';
    const digits = phone.replace(/[^0-9]/g, '');
    const valid = /^[+0-9 ()-]+$/.test(phone) &&
      (/^(7|8)\d{10}$/.test(digits) || /^\d{10}$/.test(digits)) &&
      (!phone.includes('+') || (/^\+7/.test(phone) && digits.length === 11));
    if (!valid) return 'Проверьте номер телефона, например +7 900 000-00-00.';
  }
  if (field.validity.tooLong) return 'Сократите текст до ' + field.maxLength + ' символов.';
  return '';
}

if (feedbackEndpoint.trim()) {
  form.noValidate = true;
  submit.disabled = false;
  form.addEventListener('focusin', markStart);
  for (const field of fields) {
    field.addEventListener('blur', () => fieldError(field, localError(field)));
    field.addEventListener('input', () => {
      markStart();
      if (field.hasAttribute('aria-invalid')) fieldError(field, localError(field));
    });
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    markStart();

    const invalid = fields.filter(field => {
      const message = localError(field);
      fieldError(field, message);
      return message;
    });
    if (invalid.length) {
      showStatus('Проверьте выделенные поля.', 'error');
      invalid[0].focus();
      return;
    }

    const payload = Object.fromEntries(fields.map(field => [field.name, fieldValue(field)]));
    payload.company = form.elements.namedItem('company').value;
    payload.form_started_at = startedAt.value;
    submit.disabled = true;
    submit.setAttribute('aria-busy', 'true');
    showStatus('Отправляю заявку…');

    try {
      const response = await fetch(feedbackEndpoint.trim(), {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        redirect: 'error',
        signal: AbortSignal.timeout(15000),
      });

      if (response.status === 429) {
        showStatus('Слишком много попыток. Подождите или свяжитесь с мастером напрямую.', 'error');
        return;
      }

      const isJson = response.headers.get('content-type')?.includes('application/json');
      const result = isJson ? await response.json() : null;

      if (response.status === 422) {
        const rejected = fields.filter(field => {
          const message = result?.errors?.[field.name]?.[0];
          if (typeof message !== 'string' || !message) return false;
          if (fieldValue(field) !== payload[field.name]) return false;
          fieldError(field, message);
          return true;
        });
        showStatus(rejected.length ? 'Проверьте выделенные поля.' : 'Сервер пока не принял заявку. Свяжитесь с мастером по телефону или в Telegram.', 'error');
        rejected[0]?.focus();
        return;
      }

      if (!response.ok || result?.success !== true) throw new Error('Unconfirmed feedback');
      const edited = fields.some(field => fieldValue(field) !== payload[field.name]);
      if (!edited) form.reset();
      startedAt.value = '';
      showStatus('Заявка принята.');
    } catch {
      showStatus('Не удалось подтвердить отправку. Попробуйте ещё раз, позвоните или напишите в Telegram.', 'error');
    } finally {
      submit.disabled = false;
      submit.removeAttribute('aria-busy');
    }
  });
} else {
  showStatus('Для заявки позвоните или напишите в Telegram.');
}
