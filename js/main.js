(() => {
  'use strict';

  // ---------- Theme ----------
  const themeToggle = document.getElementById('themeToggle');
  const root = document.documentElement;

  const savedTheme = localStorage.getItem('linkify-theme');
  if (savedTheme === 'light') {
    root.setAttribute('data-theme', 'light');
  }

  themeToggle?.addEventListener('click', () => {
    const isLight = root.getAttribute('data-theme') === 'light';
    if (isLight) {
      root.removeAttribute('data-theme');
      localStorage.setItem('linkify-theme', 'dark');
    } else {
      root.setAttribute('data-theme', 'light');
      localStorage.setItem('linkify-theme', 'light');
    }
  });

  // ---------- Custom cursor ----------
  const cursor = document.getElementById('cursor');
  const follower = document.getElementById('cursorFollower');

  if (cursor && follower && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let mouseX = 0;
    let mouseY = 0;
    let followerX = 0;
    let followerY = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursor.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
    });

    (function animateFollower() {
      followerX += (mouseX - followerX) * 0.15;
      followerY += (mouseY - followerY) * 0.15;
      follower.style.transform = `translate(${followerX}px, ${followerY}px) translate(-50%, -50%)`;
      requestAnimationFrame(animateFollower);
    })();

    const hoverTargets = document.querySelectorAll(
      'a, button, .dropzone, .btn-copy, .btn-reset, .theme-toggle, .btn-cta, .format-card, .stat'
    );
    hoverTargets.forEach((el) => {
      el.addEventListener('mouseenter', () => {
        cursor.classList.add('hover');
        follower.classList.add('hover');
      });
      el.addEventListener('mouseleave', () => {
        cursor.classList.remove('hover');
        follower.classList.remove('hover');
      });
    });
  }

  // ---------- Converter (hanya di index) ----------
  const dropzone = document.getElementById('dropzone');
  const fileInput = document.getElementById('fileInput');
  const result = document.getElementById('result');
  const preview = document.getElementById('preview');
  const fileNameEl = document.getElementById('fileName');
  const fileSizeEl = document.getElementById('fileSize');
  const linkOutput = document.getElementById('linkOutput');
  const copyBtn = document.getElementById('copyBtn');
  const resetBtn = document.getElementById('resetBtn');

  if (!dropzone) return;

  let currentUrl = null;

  function formatSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function revokePrevious() {
    if (currentUrl) {
      URL.revokeObjectURL(currentUrl);
      currentUrl = null;
    }
  }

  function handleFile(file) {
    if (!file) return;

    const isImage = file.type.startsWith('image/');
    const isVideo = file.type.startsWith('video/');

    if (!isImage && !isVideo) {
      alert('Silakan pilih file gambar atau video.');
      return;
    }

    revokePrevious();
    currentUrl = URL.createObjectURL(file);

    preview.innerHTML = '';

    if (isImage) {
      const img = document.createElement('img');
      img.src = currentUrl;
      img.alt = file.name;
      preview.appendChild(img);
    } else {
      const video = document.createElement('video');
      video.src = currentUrl;
      video.controls = true;
      video.muted = true;
      video.playsInline = true;
      preview.appendChild(video);
    }

    fileNameEl.textContent = file.name;
    fileSizeEl.textContent = formatSize(file.size) + ' · ' + (file.type || 'unknown');
    linkOutput.value = currentUrl;

    dropzone.hidden = true;
    result.hidden = false;
  }

  // Klik untuk buka file picker
  dropzone.addEventListener('click', () => fileInput.click());

  fileInput.addEventListener('change', () => {
    if (fileInput.files && fileInput.files[0]) {
      handleFile(fileInput.files[0]);
    }
  });

  // Drag & drop
  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach((evt) => {
    dropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
  });

  dropzone.addEventListener('dragenter', () => dropzone.classList.add('dragover'));
  dropzone.addEventListener('dragover', () => dropzone.classList.add('dragover'));
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
  dropzone.addEventListener('drop', (e) => {
    dropzone.classList.remove('dragover');
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) handleFile(file);
  });

  // Salin link
  copyBtn?.addEventListener('click', async () => {
    if (!linkOutput.value) return;
    try {
      await navigator.clipboard.writeText(linkOutput.value);
      copyBtn.classList.add('copied');
      setTimeout(() => copyBtn.classList.remove('copied'), 1800);
    } catch {
      linkOutput.select();
      document.execCommand('copy');
      copyBtn.classList.add('copied');
      setTimeout(() => copyBtn.classList.remove('copied'), 1800);
    }
  });

  // Reset
  resetBtn?.addEventListener('click', () => {
    revokePrevious();
    preview.innerHTML = '';
    fileNameEl.textContent = '';
    fileSizeEl.textContent = '';
    linkOutput.value = '';
    fileInput.value = '';
    result.hidden = true;
    dropzone.hidden = false;
  });

  // Bersihkan Object URL saat tab ditutup
  window.addEventListener('beforeunload', revokePrevious);
})();
