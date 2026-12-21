/**
 * Turns the icon radio groups in the character filter form into dropdowns.
 *
 * The radio inputs stay in the DOM and remain the source of truth, so
 * card-filters.ts (FormData / change / input events) works unchanged.
 * Without JavaScript the groups simply render as plain lists.
 */

function initFilterDropdowns(): void {
    const form = document.querySelector<HTMLFormElement>(
        '[data-character-filters]',
    );
    if (!form) return;

    const groups = Array.from(
        form.querySelectorAll<HTMLElement>('[data-dd-group]'),
    );
    if (groups.length === 0) return;

    const closeAll = (except?: HTMLElement): void => {
        for (const group of groups) {
            if (group === except) continue;
            group.classList.remove('is-open');
            group
                .querySelector('.home-dd-toggle')
                ?.setAttribute('aria-expanded', 'false');
        }
    };

    const refresh = (group: HTMLElement): void => {
        const face = group.querySelector<HTMLElement>('[data-dd-face]');
        const checked = group.querySelector<HTMLInputElement>(
            'input[type="radio"]:checked',
        );
        if (!face || !checked) return;

        const title = group.querySelector('legend')?.textContent?.trim() ?? '';
        face.replaceChildren();

        if (checked.value) {
            const button = checked.nextElementSibling;
            const icon = button?.querySelector('img');
            const text =
                button?.querySelector('.home-filter-text')?.textContent?.trim() ??
                '';

            if (icon) {
                const clone = icon.cloneNode() as HTMLImageElement;
                clone.removeAttribute('width');
                clone.removeAttribute('height');
                face.append(clone);
            }
            face.append(document.createTextNode(text));
        } else {
            face.append(document.createTextNode(title));
        }

        group.toggleAttribute('data-active', Boolean(checked.value));
    };

    for (const group of groups) {
        const toggle = group.querySelector<HTMLButtonElement>('.home-dd-toggle');

        toggle?.addEventListener('click', () => {
            const open = !group.classList.contains('is-open');
            closeAll(group);
            group.classList.toggle('is-open', open);
            toggle.setAttribute('aria-expanded', String(open));
        });

        group.addEventListener('change', () => {
            refresh(group);
            closeAll();
        });
    }

    // card-filters.ts restores saved state, then dispatches 'input' on the form.
    form.addEventListener('input', () => groups.forEach(refresh));
    form.addEventListener('reset', () =>
        window.setTimeout(() => groups.forEach(refresh), 0),
    );

    document.addEventListener('click', (event) => {
        if (!(event.target instanceof Node)) return;
        if (!groups.some((group) => group.contains(event.target as Node))) {
            closeAll();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;
        const open = groups.find((group) => group.classList.contains('is-open'));
        if (!open) return;
        closeAll();
        open.querySelector<HTMLButtonElement>('.home-dd-toggle')?.focus();
    });

    form.setAttribute('data-dd-ready', '');
    groups.forEach(refresh);
    window.addEventListener('pageshow', () => groups.forEach(refresh));
}

initFilterDropdowns();
