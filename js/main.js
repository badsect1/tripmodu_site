function setupHeroVideo() {
    const video = document.getElementById('hero-video');
    const toggle = document.querySelector('.hero-video-toggle');
    if (!video || !toggle) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const connection = navigator.connection;

    const updateToggle = () => {
        toggle.textContent = video.paused ? '배경 영상 재생' : '배경 영상 일시정지';
    };

    const play = () => video.play().catch(updateToggle);

    const updatePlayback = () => {
        if (motion.matches || connection?.saveData) {
            toggle.hidden = true;
            video.classList.remove('is-visible');
            if (video.hasAttribute('src')) {
                video.pause();
                video.removeAttribute('src');
                video.load();
            }
            return;
        }

        if (!video.hasAttribute('src')) {
            video.src = video.dataset.src;
            toggle.hidden = false;
            play();
        }
    };

    video.addEventListener('play', updateToggle);
    video.addEventListener('pause', updateToggle);
    video.addEventListener('playing', () => video.classList.add('is-visible'));
    video.addEventListener('error', () => {
        video.classList.remove('is-visible');
        toggle.hidden = true;
    });
    toggle.addEventListener('click', () => {
        if (video.paused) {
            play();
        } else {
            video.pause();
        }
    });
    motion.addEventListener('change', updatePlayback);
    connection?.addEventListener('change', updatePlayback);
    updatePlayback();
}

function setupNavigation() {
    const toggle = document.querySelector('.nav-toggle');
    const menu = document.getElementById('site-menu');
    if (!toggle || !menu) return;

    const setMenuOpen = (open) => {
        toggle.setAttribute('aria-expanded', String(open));
        menu.classList.toggle('is-open', open);
    };

    toggle.hidden = false;
    toggle.addEventListener('click', () => setMenuOpen(!menu.classList.contains('is-open')));
    toggle.closest('nav').addEventListener('click', (event) => {
        if (event.target.closest('a')) setMenuOpen(false);
    });
    document.addEventListener('click', (event) => {
        if (!event.target.closest('header nav')) setMenuOpen(false);
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && menu.classList.contains('is-open')) {
            setMenuOpen(false);
            toggle.focus();
        }
    });
    window.matchMedia('(max-width: 860px)').addEventListener('change', () => setMenuOpen(false));
}

function setupInquiryForm() {
    const form = document.querySelector('.inquiry-form');
    const status = form?.querySelector('.inquiry-status');
    if (!status) return;

    const button = form.querySelector('button[type="submit"]');
    const buttonLabel = button.textContent;
    const showStatus = (message, state) => {
        status.dataset.state = state;
        status.textContent = message;
    };

    button.disabled = false;
    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (button.disabled) return;

        const fields = new FormData(form);
        const templateParams = Object.fromEntries(
            ['org_name', 'contact_name', 'phone', 'type', 'message'].map((name) => [name, fields.get(name).trim()])
        );
        if (!templateParams.org_name || !templateParams.contact_name || !templateParams.phone) {
            showStatus('단체·기업명, 담당자 성함과 연락처를 입력해 주세요.', 'error');
            return;
        }

        button.disabled = true;
        button.textContent = '전송 중…';
        showStatus('견적 문의를 전송하고 있습니다.', 'pending');

        try {
            await window.emailjs.send('service_h6aahsj', 'template_2fj3g5s', templateParams, 'JlLa2Ll00FWlpH2hK');
            form.reset();
            showStatus('문의가 접수되었습니다. 담당자가 입력하신 연락처로 회신드리겠습니다.', 'success');
        } catch {
            showStatus('문의 전송에 실패했습니다. 다시 시도하거나 1533-8054로 전화해 주세요.', 'error');
        } finally {
            button.textContent = buttonLabel;
            button.disabled = false;
        }
    });
}

window.addEventListener('load', setupHeroVideo, { once: true });

document.addEventListener('DOMContentLoaded', () => {
    setupNavigation();
    setupInquiryForm();
    // Navbar scroll effect
    const header = document.querySelector('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.style.boxShadow = '0 4px 20px rgba(0,0,0,0.1)';
        } else {
            header.style.boxShadow = '0 2px 10px rgba(0,0,0,0.05)';
        }
    });
});
