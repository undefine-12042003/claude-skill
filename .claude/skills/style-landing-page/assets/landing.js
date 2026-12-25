// Nút sáng/tối. Chế độ đã lưu được áp từ <head> để không chớp trắng.
document.querySelector('.toggle')?.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  localStorage.setItem('theme', next);
});

// Câu hook tự đổi mỗi 4,5 giây. Dừng hẳn khi người dùng tự chọn hoặc máy bật giảm chuyển động.
const hooks = [...document.querySelectorAll('.hook')];
if (hooks.length > 1) {
  const groups = [hooks, ...['.hook-dots button', '.phil'].map(s => [...document.querySelectorAll(s)])];
  let index = 0;
  const show = i => { index = i; groups.forEach(g => g.forEach((el, k) => el.classList.toggle('active', k === i))); };
  const timer = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : setInterval(() => show((index + 1) % hooks.length), 4500);
  groups.slice(1).forEach(g => g.forEach((el, k) => el.addEventListener('click', () => { clearInterval(timer); show(k); })));
}
