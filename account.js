const accountContent = document.querySelector('#account-content');
const config = window.SUPABASE_CONFIG;

function showMessage(message, type = '') {
  const element = document.querySelector('#account-message');
  if (!element) return;
  element.textContent = message;
  element.className = `account-message ${type}`;
}

function renderForms() {
  accountContent.innerHTML = `
    <form class="account-form" id="signup-form">
      <h2>Регистрация</h2>
      <label>Имя<input class="formfield" name="name" autocomplete="name" maxlength="100" required></label>
      <label>Email<input class="formfield" name="email" type="email" autocomplete="email" required></label>
      <label>Пароль<input class="formfield" name="password" type="password" autocomplete="new-password" minlength="8" required></label>
      <button type="submit">Зарегистрироваться</button>
    </form>
    <form class="account-form" id="login-form">
      <h2>Вход</h2>
      <label>Email<input class="formfield" name="email" type="email" autocomplete="email" required></label>
      <label>Пароль<input class="formfield" name="password" type="password" autocomplete="current-password" required></label>
      <button type="submit">Войти</button>
    </form>
    <p id="account-message" class="account-message" role="status"></p>`;
}

function renderSignedIn(user) {
  const name = user.user_metadata?.full_name || user.email || 'Пользователь';
  accountContent.replaceChildren();
  const greeting = document.createElement('p');
  greeting.textContent = `Вы вошли как ${name}.`;
  const email = document.createElement('p');
  email.className = 'muted';
  email.textContent = user.email || '';
  const message = document.createElement('p');
  message.id = 'account-message';
  message.className = 'account-message';
  message.setAttribute('role', 'status');
  const actions = document.createElement('div');
  actions.className = 'account-actions';
  const logoutButton = document.createElement('button');
  logoutButton.id = 'logout-button';
  logoutButton.type = 'button';
  logoutButton.textContent = 'Выйти';
  actions.append(logoutButton);
  accountContent.append(greeting, email, actions, message);
}

if (!config?.url || !config?.anonKey) {
  accountContent.textContent = 'Подключите Supabase: укажите URL и публичный anon key проекта в файле supabase-config.js.';
} else if (!window.supabase?.createClient) {
  accountContent.textContent = 'Не удалось загрузить библиотеку Supabase. Проверьте подключение к интернету и обновите страницу.';
} else {
  const client = window.supabase.createClient(config.url, config.anonKey);
  renderForms();

  document.querySelector('#signup-form').addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector('button[type="submit"]');
    const values = new FormData(form);
    button.disabled = true;
    showMessage('Создаем аккаунт...');
    try {
      const { data, error } = await client.auth.signUp({
        email: values.get('email').trim(),
        password: values.get('password'),
        options: {
          data: { full_name: values.get('name').trim() },
          emailRedirectTo: `${location.origin}${location.pathname}`
        }
      });
      if (error) throw error;
      if (data.session) {
        renderSignedIn(data.user);
      } else {
        showMessage('Регистрация прошла успешно. Проверьте почту и подтвердите адрес для входа.', 'success');
      }
    } catch (error) {
      showMessage(error.message || 'Не удалось зарегистрироваться. Попробуйте еще раз.', 'error');
    } finally {
      if (button.isConnected) button.disabled = false;
    }
  });

  document.querySelector('#login-form').addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector('button[type="submit"]');
    const values = new FormData(form);
    button.disabled = true;
    showMessage('Выполняется вход...');
    try {
      const { data, error } = await client.auth.signInWithPassword({
        email: values.get('email').trim(),
        password: values.get('password')
      });
      if (error) throw error;
      renderSignedIn(data.user);
    } catch (error) {
      showMessage(error.message || 'Не удалось войти. Проверьте email и пароль.', 'error');
    } finally {
      if (button.isConnected) button.disabled = false;
    }
  });

  accountContent.addEventListener('click', async event => {
    if (event.target.id !== 'logout-button') return;
    const button = event.target;
    button.disabled = true;
    try {
      const { error } = await client.auth.signOut();
      if (error) throw error;
      renderForms();
    } catch (error) {
      showMessage(error.message || 'Не удалось выйти из аккаунта.', 'error');
      button.disabled = false;
    }
  });

  client.auth.getSession().then(({ data, error }) => {
    if (error) {
      showMessage(error.message || 'Не удалось проверить сессию.', 'error');
      return;
    }
    if (data.session) renderSignedIn(data.session.user);
  }).catch(error => {
    showMessage(error.message || 'Не удалось проверить сессию.', 'error');
  });
}
