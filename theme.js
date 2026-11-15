const savedTheme = localStorage.getItem('moonlight-theme');
document.documentElement.dataset.theme = savedTheme === 'dark' ? 'dark' : 'light';

function updateThemeButton() {
  const isDark = document.documentElement.dataset.theme === 'dark';
  document.querySelectorAll('[data-theme-toggle]').forEach(button => {
    button.textContent = isDark ? '☀ Светлая тема' : '☾ Тёмная тема';
    button.setAttribute('aria-pressed', String(isDark));
    button.setAttribute('aria-label', isDark ? 'Переключить на светлую тему' : 'Переключить на тёмную тему');
  });
  document.querySelectorAll('[data-theme-moon]').forEach(moon => {
    moon.src = isDark ? moon.dataset.darkSrc : moon.dataset.lightSrc;
    moon.alt = isDark ? 'Светлая луна' : 'Чёрная луна';
  });
}

document.addEventListener('click', event => {
  if (!event.target.closest('[data-theme-toggle]')) return;
  const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = nextTheme;
  localStorage.setItem('moonlight-theme', nextTheme);
  updateThemeButton();
});

document.addEventListener('DOMContentLoaded', updateThemeButton);
