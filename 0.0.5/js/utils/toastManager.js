/* ClassicToast single-style JS */
export class toastManagerClass {
    constructor(options = {}) {
        this.container = document.getElementById('toast-container');
        if (!this.container) {
            this.container = document.createElement('div');
            this.container.id = 'toast-container';
            document.body.appendChild(this.container);
        }

        this.defaultDuration = options.defaultDuration ?? 5000;
        this.exitDuration = options.exitDuration ?? 400;
        this.types = ['info', 'success', 'warning', 'error', 'neutral'];
        this.messages = {
            info: { title: 'Information', message: "Here's some useful information.", icon: 'ri-information-line' },
            success: { title: 'Success', message: 'Your action completed successfully.', icon: 'ri-check-line' },
            warning: { title: 'Warning', message: 'Please pay attention.', icon: 'ri-alert-line' },
            error: { title: 'Error', message: 'Something went wrong.', icon: 'ri-close-line' },
            neutral: { title: 'Notice', message: 'You have a new notification.', icon: 'ri-notification-line' }
        };

        // track active timers for pauses/resumes
        this._timers = new Map();
    }

    _createToastElement(type, opts = {}) {
        const duration = typeof opts.duration === 'number' ? opts.duration : this.defaultDuration;
        const msg = this.messages[type] || this.messages.info;

        const toast = document.createElement('div');
        toast.className = `toast classic-toast ${type}`;
        toast.setAttribute('role', 'status');
        toast.setAttribute('aria-live', 'polite');
        toast.dataset.duration = String(duration);

        const icon = document.createElement('div');
        icon.className = 'icon';
        icon.innerHTML = `<i class="${msg.icon}" aria-hidden="true"></i>`;

        const content = document.createElement('div');
        content.className = 'content';
        content.innerHTML = `<div class="title">${opts.title || msg.title}</div>
                         <div class="message">${opts.message || msg.message}</div>`;

        const closeBtn = document.createElement('button');
        closeBtn.className = 'close-btn';
        closeBtn.setAttribute('aria-label', 'Dismiss notification');
        closeBtn.innerHTML = '<i class="ri-close-line"></i>';

        const progress = document.createElement('div');
        progress.className = 'progress';

        toast.appendChild(icon);
        toast.appendChild(content);
        toast.appendChild(closeBtn);
        toast.appendChild(progress);

        // click close
        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.removeToast(toast);
        });

        // click on toast dismiss (not on close button)
        toast.addEventListener('click', (e) => {
            if (!e.target.closest('.close-btn')) this.removeToast(toast);
        });

        // pause on hover
        toast.addEventListener('mouseenter', () => this._pauseToast(toast));
        toast.addEventListener('mouseleave', () => this._resumeToast(toast));

        return { toast, duration, progress };
    }

    show(type = 'info', options = {}) {
        if (!this.types.includes(type)) type = 'info';
        const { toast, duration, progress } = this._createToastElement(type, options);

        this.container.appendChild(toast);

        // start enter animation
        requestAnimationFrame(() => {
            setTimeout(() => toast.classList.add('show'), 20);
        });

        // animate progress bar using CSS transform via JS
        progress.style.transition = `transform ${duration}ms linear`;
        // ensure initial state
        progress.style.transform = 'scaleX(1)';

        // set timeout to remove toast
        const removalTimer = setTimeout(() => this.removeToast(toast), duration);

        // store timer and start time for pause/resume
        const meta = {
            remaining: duration,
            end: Date.now() + duration,
            timeoutId: removalTimer
        };
        this._timers.set(toast, meta);

        // schedule progress to end (ensure transform occurs after adding to DOM)
        requestAnimationFrame(() => {
            progress.style.transform = 'scaleX(0)';
        });

        return toast;
    }

    removeToast(toast) {
        if (!toast || !toast.parentElement) return;
        // clear timers
        const meta = this._timers.get(toast);
        if (meta && meta.timeoutId) clearTimeout(meta.timeoutId);
        this._timers.delete(toast);

        // animate out
        toast.classList.remove('show');
        toast.style.pointerEvents = 'none';
        setTimeout(() => {
            if (toast.parentElement) toast.parentElement.removeChild(toast);
        }, this.exitDuration);
    }

    _pauseToast(toast) {
        const meta = this._timers.get(toast);
        if (!meta) return;
        // calculate remaining
        meta.remaining = Math.max(0, meta.end - Date.now());
        if (meta.timeoutId) clearTimeout(meta.timeoutId);
        // pause progress transition and freeze it
        const progress = toast.querySelector('.progress');
        if (progress) {
            // compute computed transform progress
            const style = window.getComputedStyle(progress);
            const matrix = style.transform || style.webkitTransform;
            // approximate current scaleX by reading transform matrix if possible
            let scaleX = 1;
            if (matrix && matrix !== 'none') {
                const values = matrix.match(/matrix\((.+)\)/);
                if (values && values[1]) {
                    const parts = values[1].split(',');
                    // matrix(a, b, c, d, tx, ty) -> a is scaleX
                    scaleX = parseFloat(parts[0]);
                }
            } else {
                // fallback: compute by computed width ratio (not perfect)
                const rect = progress.getBoundingClientRect();
                scaleX = rect.width > 0 ? (rect.width / toast.getBoundingClientRect().width) : 0;
            }
            // freeze
            progress.style.transition = '';
            progress.style.transform = `scaleX(${scaleX})`;
        }
        this._timers.set(toast, meta);
    }

    _resumeToast(toast) {
        const meta = this._timers.get(toast);
        if (!meta) return;
        const progress = toast.querySelector('.progress');
        // resume progress animation from current state to 0 over remaining ms
        requestAnimationFrame(() => {
            if (progress) {
                progress.style.transition = `transform ${meta.remaining}ms linear`;
                progress.style.transform = 'scaleX(0)';
            }
            meta.end = Date.now() + meta.remaining;
            meta.timeoutId = setTimeout(() => this.removeToast(toast), meta.remaining);
            this._timers.set(toast, meta);
        });
    }

    clearAll() {
        const toasts = Array.from(this.container.querySelectorAll('.toast'));
        toasts.forEach(t => this.removeToast(t));
    }

    // convenience: show all types in sequence
    showAll(duration = null) {
        const d = typeof duration === 'number' ? duration : this.defaultDuration;
        const types = this.types.slice();
        types.forEach((t, i) => {
            setTimeout(() => this.show(t, { duration: d }), i * 300);
        });
    }
}



// expose global ClassicToast API
// const toastManager = new toastManagerClass();

// window.ClassicToast = {
//     show: (type, options) => toastManager.show(type, options),
//     info: (msg, opts) => toastManager.show('info', { ...opts, message: msg }),
//     success: (msg, opts) => toastManager.show('success', { ...opts, message: msg }),
//     warning: (msg, opts) => toastManager.show('warning', { ...opts, message: msg }),
//     error: (msg, opts) => toastManager.show('error', { ...opts, message: msg }),
//     neutral: (msg, opts) => toastManager.show('neutral', { ...opts, message: msg }),
//     clear: () => toastManager.clearAll(),
//     showAll: (duration) => toastManager.showAll(duration)
// };