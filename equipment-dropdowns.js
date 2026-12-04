(() => {
    const menus = [];

    function close(menu, restoreFocus = false) {
        menu.list.classList.add('hidden');
        menu.trigger.setAttribute('aria-expanded', 'false');
        if (restoreFocus) menu.trigger.focus();
    }

    for (const id of ['camera', 'lens']) {
        const select = document.getElementById(id);
        const label = select.previousElementSibling;
        label.id = id + '-label';

        const root = document.createElement('div');
        root.className = 'relative clb-equipment-menu';
        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'w-full bg-zinc-900 border border-zinc-700 rounded-[4px] p-2.5 text-xs text-left flex justify-between items-center gap-2';
        trigger.setAttribute('aria-expanded', 'false');
        trigger.setAttribute('aria-controls', id + '-options');
        trigger.setAttribute('aria-labelledby', label.id + ' ' + id + '-value');
        const value = document.createElement('span');
        value.id = id + '-value';
        const icon = document.querySelector('#stock-button :is(i, svg)').cloneNode(true);
        icon.classList.add('shrink-0');
        icon.setAttribute('aria-hidden', 'true');
        trigger.append(value, icon);

        const list = document.createElement('div');
        list.id = id + '-options';
        list.className = 'hidden absolute z-50 w-full mt-1 bg-zinc-900 border border-zinc-700 rounded-[4px] shadow-2xl max-h-60 overflow-y-auto glass-panel';
        const entries = [];
        const menu = { root, trigger, list };

        function syncSelection() {
            value.textContent = select.options[select.selectedIndex]?.label || '';
            for (const { option, button } of entries) {
                button.setAttribute('aria-pressed', String(option.selected));
            }
        }

        for (const optgroup of select.querySelectorAll('optgroup')) {
            const group = document.createElement('div');
            const title = document.createElement('div');
            title.id = id + '-group-' + list.childElementCount;
            title.className = 'px-3 py-1 bg-white/5 text-[9px] font-bold uppercase text-violet-400';
            title.textContent = optgroup.label;
            group.setAttribute('role', 'group');
            group.setAttribute('aria-labelledby', title.id);
            group.append(title);
            for (const option of optgroup.querySelectorAll('option')) {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'stock-option block w-full px-3 py-2 text-left text-[11px] font-bold border-b border-white/5';
                button.disabled = option.disabled || optgroup.disabled;
                button.textContent = option.label;
                button.addEventListener('click', () => {
                    select.selectedIndex = option.index;
                    select.dispatchEvent(new Event('input', { bubbles: true }));
                    select.dispatchEvent(new Event('change', { bubbles: true }));
                    close(menu, true);
                });
                entries.push({ option, button });
                group.append(button);
            }
            list.append(group);
        }

        function open() {
            for (const other of menus) {
                if (menu !== other) close(other);
            }
            for (const dropdown of document.querySelectorAll('#profile-dropdown, #stock-dropdown')) {
                dropdown.classList.add('hidden');
            }
            list.classList.remove('hidden');
            trigger.setAttribute('aria-expanded', 'true');
            const entry = entries.find(({ option, button }) => option.selected && !button.disabled)
                || entries.find(({ button }) => !button.disabled);
            entry?.button.focus();
        }

        trigger.addEventListener('click', () => {
            if (list.classList.contains('hidden')) open();
            else close(menu);
        });
        root.addEventListener('keydown', event => {
            if (event.key === 'Escape' && !list.classList.contains('hidden')) {
                event.preventDefault();
                close(menu, true);
            } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault();
                if (list.classList.contains('hidden')) {
                    open();
                    return;
                }
                const buttons = entries.map(({ button }) => button).filter(button => !button.disabled);
                const index = buttons.indexOf(document.activeElement);
                const direction = event.key === 'ArrowDown' ? 1 : -1;
                const next = index === -1
                    ? (direction === 1 ? 0 : buttons.length - 1)
                    : (index + direction + buttons.length) % buttons.length;
                buttons[next]?.focus();
            }
        });
        root.addEventListener('focusout', event => {
            if (!root.contains(event.relatedTarget)) close(menu);
        });
        select.addEventListener('change', syncSelection);
        syncSelection();

        root.append(trigger, list);
        select.after(root);
        select.hidden = true;
        label.htmlFor = trigger.id = id + '-trigger';
        menus.push(menu);
    }

    document.addEventListener('click', event => {
        for (const menu of menus) {
            if (!menu.root.contains(event.target)) close(menu);
        }
    });
})();
