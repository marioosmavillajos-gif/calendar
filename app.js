function showSchedule() {
    document.getElementById("scheduleScreen").style.display = "block";
    document.getElementById("calendarScreen").style.display = "none";
}

function showCalendar() {
    document.getElementById("scheduleScreen").style.display = "none";
    document.getElementById("calendarScreen").style.display = "block";
}


// =======================
// HORARIO AVANZADO
// =======================

const startHour = 8;
const endHour = 24;
const days = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];

function generateHourOptions() {
    const startSelect = document.getElementById("startHour");
    const endSelect = document.getElementById("endHour");

    for (let i = startHour; i <= endHour; i++) {
        const option1 = document.createElement("option");
        option1.value = i;
        option1.textContent = i + ":00";
        startSelect.appendChild(option1);

        const option2 = document.createElement("option");
        option2.value = i;
        option2.textContent = i + ":00";
        endSelect.appendChild(option2);
    }
}

function createScheduleGrid() {
    const grid = document.getElementById("scheduleGrid");
    grid.innerHTML = "";

    // Header vacío
    grid.appendChild(document.createElement("div"));

    // Encabezados días
    days.forEach(day => {
        const header = document.createElement("div");
        header.textContent = day;
        header.classList.add("day-header");
        grid.appendChild(header);
    });

    // Filas por hora
    for (let hour = startHour; hour <= endHour; hour++) {
        const hourLabel = document.createElement("div");
        hourLabel.textContent = hour + ":00";
        hourLabel.classList.add("hour-label");
        grid.appendChild(hourLabel);

        for (let day = 0; day < days.length; day++) {
            const cell = document.createElement("div");
            cell.dataset.day = day;
            cell.dataset.hour = hour;
            grid.appendChild(cell);
        }
    }
}

function addActivity() {
    const name = document.getElementById("activityName").value;
    const color = document.getElementById("activityColor").value;
    const start = parseInt(document.getElementById("startHour").value);
    const end = parseInt(document.getElementById("endHour").value);

    const checkedDays = [...document.querySelectorAll('.add-activity input[type="checkbox"]:checked')];

    if (!name || start >= end || checkedDays.length === 0) {
        alert("Completa todos los campos correctamente");
        return;
    }

    checkedDays.forEach(dayCheckbox => {
        const dayIndex = parseInt(dayCheckbox.value) - 1;

        // create a single block that spans the selected hours
        const grid = document.getElementById('scheduleGrid');

        // calculate grid row start/end (grid has a header row for day headers)
        const hourOffsetStart = start - startHour; // 0-based
        const hourOffsetEnd = end - startHour; // exclusive
        // rows: 1 = header, so first hour row is 2
        const gridRowStart = 2 + hourOffsetStart;
        const gridRowEnd = 2 + hourOffsetEnd;

        // column: first column is hour labels, so days start at column 2
        const gridCol = 2 + dayIndex;

        const block = document.createElement('div');
        block.classList.add('activity-block');
        block.textContent = name;
        block.style.backgroundColor = color;
        // position the block absolutely inside the grid so it doesn't affect layout
        const firstCell = document.querySelector(
            `[data-day='${dayIndex}'][data-hour='${start}']`
        );

        if (firstCell) {
            const gridRect = grid.getBoundingClientRect();
            const firstRect = firstCell.getBoundingClientRect();
            // get the last hour cell (end - 1) to compute exact bottom
            const lastCell = document.querySelector(
                `[data-day='${dayIndex}'][data-hour='${end - 1}']`
            );

            const lastRect = lastCell ? lastCell.getBoundingClientRect() : firstRect;

            // compute offsets relative to grid
            const left = firstRect.left - gridRect.left;
            const top = firstRect.top - gridRect.top;
            const width = firstRect.width;
            // height from top of firstRect to bottom of lastRect
            const height = (lastRect.top - firstRect.top) + lastRect.height;

            block.style.position = 'absolute';
            block.style.left = left + 'px';
            block.style.top = top + 'px';
            block.style.width = width + 'px';
            block.style.height = height + 'px';
            block.style.zIndex = 50;
        }
        block.dataset.day = dayIndex;
        block.dataset.start = start;
        block.dataset.end = end;

        // clear underlying cells' content for those hours (so no duplicates)
        for (let hour = start; hour < end; hour++) {
            const cell = document.querySelector(
                `[data-day='${dayIndex}'][data-hour='${hour}']`
            );
            if (cell) {
                cell.innerHTML = '';
            }
        }

        // Append block to grid
        grid.appendChild(block);
    });

    saveSchedule();
}

function saveSchedule() {
    localStorage.setItem("scheduleHTML", document.getElementById("scheduleGrid").innerHTML);
}

function loadSchedule() {
    const saved = localStorage.getItem("scheduleHTML");
    const grid = document.getElementById("scheduleGrid");
    if (saved) {
        const temp = document.createElement('div');
        temp.innerHTML = saved;
        const savedHours = temp.querySelectorAll('.hour-label').length;
        const expectedHours = endHour - startHour + 1;

        if (savedHours === expectedHours) {
            grid.innerHTML = saved;
        } else {
            // Saved grid doesn't match current start/end hours; remove it so
            // the freshly generated grid (8..24) is used instead.
            localStorage.removeItem("scheduleHTML");
        }
    }
}

generateHourOptions();
createScheduleGrid();
loadSchedule();

// Modal control: abrir/cerrar y enlazar botones
function openActivityModal() {
    const modal = document.getElementById('activityModal');
    if (modal) modal.style.display = 'flex';
}

function closeActivityModal() {
    const modal = document.getElementById('activityModal');
    if (modal) modal.style.display = 'none';

    // limpiar campos
    const name = document.getElementById('activityName');
    if (name) name.value = '';
    const color = document.getElementById('activityColor');
    if (color) color.value = '#f0f0f0';
    const start = document.getElementById('startHour');
    if (start) start.selectedIndex = 0;
    const end = document.getElementById('endHour');
    if (end) end.selectedIndex = 0;
    document.querySelectorAll('.add-activity input[type="checkbox"]').forEach(cb => cb.checked = false);
}

// Enlazar botones si existen
const openBtn = document.getElementById('openActivityBtn');
if (openBtn) openBtn.onclick = openActivityModal;
const closeBtn = document.getElementById('closeActivityBtn');
if (closeBtn) closeBtn.onclick = closeActivityModal;
const cancelBtn = document.getElementById('cancelActivity');
if (cancelBtn) cancelBtn.onclick = closeActivityModal;
const confirmBtn = document.getElementById('confirmAddActivity');
if (confirmBtn) confirmBtn.onclick = function(){ addActivity(); closeActivityModal(); };

// Cerrar modal al hacer click fuera del contenido
window.addEventListener('click', function(e){
    const modal = document.getElementById('activityModal');
    if (modal && e.target === modal) {
        closeActivityModal();
    }
});



// =======================
// CALENDARIO
// =======================

let currentDate = new Date();

function renderCalendar() {
    const calendar = document.getElementById("calendar");
    calendar.innerHTML = "";

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    document.getElementById("monthTitle").innerText =
        currentDate.toLocaleString("es-ES", { month: "long", year: "numeric" });

    
    const weekDays = ["L", "M", "X", "J", "V", "S", "D"];

    weekDays.forEach(day => {
        const header = document.createElement("div");
        header.classList.add("day", "header-day");
        header.innerText = day;
        calendar.appendChild(header);
    });

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const startDay = firstDay === 0 ? 6 : firstDay - 1;

    for (let i = 0; i < startDay; i++) {
        const empty = document.createElement("div");
        calendar.appendChild(empty);
    }


    for (let day = 1; day <= daysInMonth; day++) {
        const div = document.createElement("div");
        div.classList.add("day");
        div.innerText = day;

        const key = `work-${year}-${month}-${day}`;

        if (localStorage.getItem(key)) {
            div.classList.add("selected");
        }

        div.onclick = function() {
            div.classList.toggle("selected");

            if (div.classList.contains("selected")) {
                localStorage.setItem(key, true);
            } else {
                localStorage.removeItem(key);
            }
        };

        calendar.appendChild(div);
    }
}

function changeMonth(direction) {
    currentDate.setMonth(currentDate.getMonth() + direction);
    renderCalendar();
}

renderCalendar();
