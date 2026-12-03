(() => {
    const key = "clb_onboarding_seen_v1";
    const es = document.documentElement.lang === "es";
    const labels = es
        ? { guide: "Guía rápida", welcome: "Bienvenido a Cinematic Look Builder", intro: "Configura la cámara y el look de tu escena. Con esta guía verás cómo generar y copiar el JSON técnico y el prompt semántico.", skip: "Omitir", next: "Siguiente", back: "Atrás", start: "Continuar", finish: "Empezar", step: "Paso", tip: "Consejo", example: ["Cámara", "Óptica y color", "JSON y prompt"] }
        : { guide: "Quick Studio Guide", welcome: "Welcome to Cinematic Look Builder", intro: "Set up your camera and shape the look of your scene. Follow this guide to learn how to generate and copy technical JSON and a semantic prompt.", skip: "Skip", next: "Next", back: "Back", start: "Continue", finish: "Get started", step: "Step", tip: "Tip", example: ["Camera", "Optics and color", "JSON and prompt"] };
    const steps = [
        ["#tour-camera-optics", "camera", ["Camera and optics", "Choose the camera, lens, focal length and aperture for your scene.", "Start with a camera and lens that match the look you have in mind."], ["Cámara y óptica", "Elige la cámara, la lente, la distancia focal y la apertura de tu escena.", "Empieza con una cámara y una lente que encajen con el look que buscas."]],
        ["#profile-button", "layers", ["Log profile", "Choose a Log profile to apply a camera-specific tonal mapping.", "Clear the Log profile to use a film stock instead."], ["Perfil Log", "Elige un perfil Log para aplicar una curva tonal de cámara.", "Quita el perfil Log para usar una emulsión."]],
        ["#stock-button", "film", ["Film Stock", "Choose a film emulsion to simulate its color, contrast, and grain. The list includes color negatives, black-and-white film, and slide film.", "Try Portra 400 for soft skin tones or Tri-X 400 for contrasty black and white."], ["Emulsión cinematográfica", "Elige una emulsión para simular su color, contraste y grano. Hay negativos en color, películas en blanco y negro y diapositivas.", "Prueba Portra 400 para tonos de piel suaves o Tri-X 400 para un blanco y negro contrastado."]],
        ["#tour-look-controls", "sliders-horizontal", ["Fine-tune the look", "Adjust parameters such as white balance, contrast and grain.", "The active profile determines which controls are available."], ["Ajusta el look", "Ajusta parámetros como el balance de blancos, el contraste y el grano.", "El perfil activo determina qué controles están disponibles."]],
        [".generate-button", "sparkles", ["Generate", "Select Generate to update both outputs using your current settings.", "Generate again after changing the setup."], ["Genera el resultado", "Pulsa Generar para actualizar ambas salidas con tus ajustes.", "Vuelve a generar el resultado si cambias la configuración."]],
        ["#resultado", "braces", ["Technical JSON", "The JSON records your camera, optics and look settings as structured data.", "Use Copy above the JSON to keep or reuse those settings."], ["JSON técnico", "El JSON reúne los ajustes de cámara, óptica y look en un formato estructurado.", "Pulsa Copiar encima del JSON para guardar o reutilizar esos ajustes."]],
        ["#promptResultado", "message-square", ["Semantic Prompt", "This output turns your settings into a written description of the scene’s cinematic look. It describes optics, color, contrast and texture based on your choices.", "Select Copy Prompt and paste it into your image or video generator. Add the subject, action and setting for your scene."], ["Prompt semántico", "Esta salida convierte tus ajustes en una descripción escrita del look cinematográfico. Describe la óptica, el color, el contraste y la textura según tus elecciones.", "Pulsa Copiar prompt y pégalo en tu generador de imágenes o vídeo. Añade el sujeto, la acción y el lugar de la escena."]]
    ];
    const triggers = document.querySelectorAll("[data-clb-tour]");
    const dialog = document.createElement("dialog");
    if (typeof dialog.showModal !== "function") {
        triggers.forEach(trigger => { trigger.hidden = true; });
        return;
    }
    dialog.className = "clb-tour";
    dialog.setAttribute("aria-labelledby", "clb-tour-title");
    dialog.innerHTML = '<div class="clb-tour-spot" hidden></div><div class="clb-tour-card"></div>';
    document.body.append(dialog);

    const card = dialog.querySelector(".clb-tour-card");
    const spot = dialog.querySelector(".clb-tour-spot");
    let index = 0;
    let completed = false;
    let opener;
    let entrance;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    try { completed = localStorage.getItem(key) === "true"; } catch {}

    function position() {
        if (!dialog.open || !index) return;
        const target = document.querySelector(steps[index - 1][0]);
        const bounds = target.getBoundingClientRect();
        const panel = target.closest('[class~="lg:overflow-y-auto"]');
        const panelBounds = panel && getComputedStyle(panel).overflowY === "auto"
            ? panel.getBoundingClientRect()
            : null;
        const width = document.documentElement.clientWidth;
        const height = document.documentElement.clientHeight;
        const pad = 6;
        const left = Math.max(0, bounds.left - pad);
        const top = Math.max(0, panelBounds?.top ?? 0, bounds.top - pad);
        const right = Math.min(width, bounds.right + pad);
        const bottom = Math.min(height, panelBounds?.bottom ?? height, bounds.bottom + pad);
        const visible = right > left && bottom > top;
        spot.hidden = !visible;
        dialog.toggleAttribute("data-spotlight", visible);
        const w = card.offsetWidth;
        const h = card.offsetHeight;
        let x = (width - w) / 2;
        let y = (height - h) / 2;
        if (visible) {
            Object.assign(spot.style, { left: left + "px", top: top + "px", width: right - left + "px", height: bottom - top + "px" });
            if (right + w + 28 <= width || left >= w + 28) {
                x = right + w + 28 <= width ? right + 16 : left - w - 16;
                y = (top + bottom - h) / 2;
            } else {
                x = (left + right - w) / 2;
                y = bottom + h + 28 <= height || height - bottom >= top ? bottom + 16 : top - h - 16;
            }
        }
        dialog.style.left = Math.max(12, Math.min(width - w - 12, x)) + "px";
        dialog.style.top = Math.max(12, Math.min(height - h - 12, y)) + "px";
    }

    const button = (action, text, primary = false) =>
        '<button type="button" class="clb-tour-button' + (primary ? ' clb-tour-primary' : '') + '" data-action="' + action + '">' + text + '</button>';

    function render() {
        dialog.toggleAttribute("data-step", index > 0);
        if (!index) {
            card.innerHTML = '<div><div class="clb-tour-label">● ' + labels.guide +
                '</div><h2 id="clb-tour-title" tabindex="-1">' + labels.welcome + '</h2></div><p>' + labels.intro +
                '</p><div class="clb-tour-chips">' + labels.example.map(text => '<span>' + text + '</span>').join("") +
                '</div><div class="clb-tour-actions">' + button('close', labels.skip) + button('next', labels.start + ' →', true) + '</div>';
        } else {
            const step = steps[index - 1];
            const [title, description, tip] = step[es ? 3 : 2];
            card.innerHTML = '<div class="clb-tour-top"><div class="clb-tour-buttons"><span class="clb-tour-icon"><i data-lucide="' + step[1] +
                '" aria-hidden="true"></i></span><div><div class="clb-tour-label">' + labels.step + ' ' + index + ' / ' + steps.length +
                '</div><h2 id="clb-tour-title" tabindex="-1">' + title + '</h2></div></div><button type="button" class="clb-tour-skip" data-action="close">' +
                labels.skip + '</button></div><p>' + description + '</p><div class="clb-tour-tip"><strong>' + labels.tip + ':</strong> ' + tip +
                '</div><div class="clb-tour-actions"><div class="clb-tour-dots">' + steps.map((_, i) => {
                    const n = i + 1;
                    return '<button type="button" data-index="' + n + '" aria-label="' + labels.step + ' ' + n + '"' +
                        (n === index ? ' aria-current="step"' : n < index ? ' data-done' : '') + '></button>';
                }).join("") + '</div><div class="clb-tour-buttons">' + (index > 1 ? button('back', '← ' + labels.back) : '') +
                (index === steps.length ? button('finish', '✓ ' + labels.finish, true) : button('next', labels.next + ' →', true)) + '</div></div>';
            window.lucide?.createIcons();
            document.querySelector(step[0]).scrollIntoView?.({ block: "center", inline: "nearest", behavior: "instant" });
        }
        card.querySelector("h2").focus({ preventScroll: true });
        position();
        entrance?.cancel();
        if (dialog.open && !motion.matches) {
            entrance = card.animate?.([
                { opacity: 0, transform: "translate3d(0, 6px, 0) scale(0.985)" },
                { opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" }
            ], { duration: 220, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
        }
    }

    function start() {
        if (dialog.open) return;
        opener = document.activeElement;
        index = 0;
        delete dialog.dataset.spotlight;
        spot.hidden = true;
        dialog.removeAttribute("style");
        render();
        dialog.showModal();
        card.querySelector("h2").focus({ preventScroll: true });
    }

    dialog.addEventListener("click", event => {
        const control = event.target.closest("button");
        if (!control) return;
        if (["close", "finish"].includes(control.dataset.action)) {
            if (control.dataset.action === "finish") opener = document.getElementById("camera");
            dialog.close();
            return;
        }
        index = control.dataset.index ? Number(control.dataset.index) : index + (control.dataset.action === "back" ? -1 : 1);
        render();
    });
    dialog.addEventListener("close", () => {
        completed = true;
        try { localStorage.setItem(key, "true"); } catch {}
        opener?.focus({ preventScroll: opener.id !== "camera" });
    });
    triggers.forEach(trigger => trigger.addEventListener("click", start));
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    document.fonts?.ready.then(position);

    if (!completed) {
        const observer = new MutationObserver(openWhenReady);
        function openWhenReady() {
            if (document.getElementById("cookieBanner")) return;
            observer.disconnect();
            if (!completed) start();
        }
        observer.observe(document.body, { childList: true });
        openWhenReady();
    }
})();
