import './styles.css';

const app = document.querySelector('#app');

if (!(app instanceof HTMLElement)) {
    throw new Error('Widget root is unavailable.');
}

const shell = document.createElement('main');
shell.id = 'widget';
shell.style.containerType = 'inline-size';
shell.setAttribute('aria-label', 'Studio One widget');

const header = document.createElement('header');
header.className = 'widget-header';
const heading = document.createElement('h1');
heading.textContent = 'Studio One';
header.append(heading);

const body = document.createElement('section');
body.className = 'widget-body';
body.setAttribute('aria-live', 'polite');

const loading = document.createElement('div');
loading.className = 'state-panel loading-panel';
loading.setAttribute('role', 'status');
loading.setAttribute('aria-label', 'Loading');
const skeleton = document.createElement('span');
skeleton.className = 'skeleton';
skeleton.setAttribute('aria-hidden', 'true');
loading.append(skeleton);

const empty = document.createElement('div');
empty.className = 'state-panel message-panel';
const emptyMessage = document.createElement('p');
emptyMessage.textContent = 'Nothing to show yet.';
const emptyAction = document.createElement('button');
emptyAction.type = 'button';
emptyAction.textContent = 'Show widget';
empty.append(emptyMessage, emptyAction);

const error = document.createElement('div');
error.className = 'state-panel message-panel';
error.setAttribute('role', 'alert');
const errorMessage = document.createElement('p');
errorMessage.textContent = 'The widget could not be displayed.';
const retry = document.createElement('button');
retry.type = 'button';
retry.textContent = 'Retry';
error.append(errorMessage, retry);

const stale = document.createElement('div');
stale.className = 'state-panel stale-panel';
stale.setAttribute('role', 'status');
stale.textContent = 'Showing the latest available view.';

const data = document.createElement('div');
data.className = 'state-panel content-panel';
data.setAttribute('aria-label', 'Widget content');

const panels = { loading, empty, error, stale, data };
function showState(state) {
    Object.entries(panels).forEach(([name, panel]) => {
        panel.classList.toggle('is-visible', name === state);
    });
}

body.append(loading, empty, error, stale, data);

const footer = document.createElement('footer');
footer.className = 'widget-footer';
footer.textContent = 'Keep this footer';

shell.append(header, body, footer);
app.replaceChildren(shell);

// Re-apply current theme tokens to the dynamically created widget on theme changes.
function applyThemeColors() {
    const styles = getComputedStyle(document.documentElement);
    shell.style.backgroundColor = styles.getPropertyValue('--color-card').trim();
    shell.style.color = styles.getPropertyValue('--color-text').trim();
}

const colorScheme = window.matchMedia('(prefers-color-scheme: dark)');
colorScheme.addEventListener('change', applyThemeColors);
const themeObserver = new MutationObserver(applyThemeColors);
themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

// Set the initial state synchronously before rendering the static content.
showState('loading');
emptyAction.addEventListener('click', () => showState('data'));
retry.addEventListener('click', () => showState('data'));
showState('data');
applyThemeColors();

// Listen for relevant instrument context without changing the requested heading/footer.
let currentTicker = '';
function initFdc3() {
    if (typeof window.fdc3 === 'undefined') return;
    try {
        window.fdc3.addContextListener('fdc3.instrument', (context) => {
            try {
                const candidate = context?.id?.ticker;
                if (typeof candidate !== 'string') return;
                const ticker = candidate.trim().slice(0, 32);
                if (!/^[A-Za-z0-9.^_-]+$/.test(ticker) || ticker === currentTicker) return;
                currentTicker = ticker;
                shell.setAttribute('aria-label', `Studio One widget for ${ticker}`);
            } catch {
                // Ignore malformed or inaccessible context data.
            }
        });
    } catch {
        // The widget remains usable when FDC3 listener registration is unavailable.
    }
}

initFdc3();
