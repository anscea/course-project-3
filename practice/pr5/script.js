const field = document.querySelector('#field');
const board = document.querySelector('#board');
const message = document.querySelector('#message');
const preview = document.querySelector('#preview');

// Координаты левого верхнего угла
const parts = [
    { name: 'tree', left: 0, top: 0 },
    { name: 'tail', left: 226, top: 307 },
    { name: 'body', left: 88, top: 129 },
    { name: 'legs', left: 102, top: 241 },
    { name: 'arm', left: 16, top: 116 },
    { name: 'head', left: 66, top: 68 }
];

let scale, width;
const height = 1000;
let drag = null;
let animal = null;

for (const part of parts) {
    const img = new Image();
    img.src = 'img/' + part.name + '.png';
    img.alt = '';
    img.draggable = false;
    part.el = document.createElement('div');
    part.el.className = 'part ' + part.name;
    part.el.append(img);
    board.append(part.el);

    const copy = img.cloneNode();
    copy.style.left = part.left + 'px';
    copy.style.top = part.top + 'px';
    preview.append(copy);
}

// Храним положение центра, чтобы при повороте деталь оставалась на месте.
function place(part, x, y) {
    const sideways = part.angle % 180 !== 0;
    const halfWidth = (sideways ? part.h : part.w) / 2;
    const halfHeight = (sideways ? part.w : part.h) / 2;
    part.x = Math.max(halfWidth, Math.min(width - halfWidth, x));
    part.y = Math.max(halfHeight, Math.min(height - halfHeight, y));
    part.el.style.left = part.x - part.w / 2 + 'px';
    part.el.style.top = part.y - part.h / 2 + 'px';
    part.el.style.transform = 'rotate(' + part.angle + 'deg)';
}

function resize() {
    scale = Math.min(0.6, field.clientWidth / 800);
    preview.style.zoom = Math.min(scale, preview.parentElement.clientWidth / 286);
    width = field.clientWidth / scale;
    field.style.height = height * scale + 'px';
    board.style.width = width + 'px';
    board.style.height = height + 'px';
    board.style.transform = 'scale(' + scale + ')';
    for (const part of animal ? [animal] : parts) {
        place(part, part.x, part.y);
    }
}

function shuffle() {
    if (drag) return;
    animal = null;
    message.textContent = '';
    board.replaceChildren(...parts.map(part => part.el));
    // Длинные детали по краям, остальные в четырёх свободных ячейках.
    const rows = Math.random() < 0.5 ? [140, 860] : [860, 140];
    const cells = [[0.27, 370], [0.73, 370], [0.27, 630], [0.73, 630]];
    for (const part of parts) {
        if (part.h > 300) {
            part.angle = Math.random() < 0.5 ? 90 : 270;
            place(part, part.h / 2 + Math.random() * (width - part.h), rows.pop());
        } else {
            part.angle = 90 * (1 + Math.floor(Math.random() * 3));
            const index = Math.floor(Math.random() * cells.length);
            const [column, row] = cells.splice(index, 1)[0];
            place(part, column * width, row);
        }
    }
}

function checkWin() {
    if (animal || parts.some(part => part.angle !== 0)) return;

    // у собранных деталей одинаковое смещение относительно образца
    const dx = parts.map(part => part.x - part.w / 2 - part.left);
    const dy = parts.map(part => part.y - part.h / 2 - part.top);
    const tolerance = 15;
    if (Math.max(...dx) - Math.min(...dx) > tolerance ||
        Math.max(...dy) - Math.min(...dy) > tolerance) return;

    const group = document.createElement('div');
    group.className = 'animal';
    board.append(group);
    animal = { el: group, w: group.offsetWidth, h: group.offsetHeight, angle: 0 };
    place(animal, dx[0] + animal.w / 2, dy[0] + animal.h / 2);

    for (const part of parts) {
        group.append(part.el);
        part.el.style.left = part.x - part.w / 2 - animal.x + animal.w / 2 + 'px';
        part.el.style.top = part.y - part.h / 2 - animal.y + animal.h / 2 + 'px';
    }
    // сначала показываем прежние позиции внутри группы, затем выравниваем детали
    group.getBoundingClientRect();
    for (const part of parts) {
        part.el.style.left = part.left + 'px';
        part.el.style.top = part.top + 'px';
    }
    message.textContent = 'Лемур собран!';
}

function rotate(part, degrees) {
    part.angle = (part.angle + degrees + 360) % 360;
    place(part, part.x, part.y);
    checkWin();
}

function getPart(event) {
    const element = event.target.closest('.part, .animal');
    if (!element) return null;
    return animal || parts.find(part => part.el === element);
}

board.onpointerdown = event => {
    const part = getPart(event);
    if (!part || drag || event.button !== 0) return;
    board.setPointerCapture(event.pointerId);
    drag = {
        part, id: event.pointerId, moved: false,
        mouseX: event.clientX, mouseY: event.clientY,
        x: part.x, y: part.y
    };
};

board.onpointermove = event => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.mouseX;
    const dy = event.clientY - drag.mouseY;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    drag.moved = true;
    place(drag.part, drag.x + dx / scale, drag.y + dy / scale);
};

board.onpointerup = board.onpointercancel = board.onlostpointercapture = event => {
    if (!drag || event.pointerId !== drag.id) return;
    const { part, moved } = drag;
    drag = null;
    if (event.type !== 'pointerup') return;
    if (!moved && !animal) rotate(part, 90);
    else checkWin();
};

board.oncontextmenu = event => {
    event.preventDefault();
    const part = getPart(event);
    if (part && !animal && !drag) rotate(part, -90);
};

window.addEventListener('load', () => {
    for (const part of parts) {
        part.w = part.el.offsetWidth;
        part.h = part.el.offsetHeight;
        part.x = part.y = 0;
    }
    resize();
    shuffle();
    window.addEventListener('resize', resize);
    document.querySelector('#shuffle').onclick = shuffle;
});
