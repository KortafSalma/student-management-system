const STORAGE_KEYS = ["students", "teachers", "classes", "subjects", "grades"];

const entityConfig = {
    students: {
        title: "Étudiants",
        singular: "étudiant",
        icon: "fa-user-graduate",
        fields: [
            { name: "name", label: "Nom complet", type: "text", required: true },
            { name: "email", label: "Email", type: "email", required: true },
            { name: "phone", label: "Téléphone", type: "tel", required: true },
            { name: "classId", label: "Classe", type: "select", source: "classes", required: true },
            { name: "status", label: "Statut", type: "select", options: ["Actif", "Inactif"], required: true },
            { name: "pictureUrl", label: "Photo (URL HTTP/HTTPS)", type: "url", required: false }
        ]
    },
    teachers: {
        title: "Enseignants",
        singular: "enseignant",
        icon: "fa-chalkboard-user",
        fields: [
            { name: "name", label: "Nom complet", type: "text", required: true },
            { name: "email", label: "Email", type: "email", required: true },
            { name: "phone", label: "Téléphone", type: "tel", required: true },
            { name: "specialty", label: "Spécialité", type: "text", required: true },
            { name: "status", label: "Statut", type: "select", options: ["Actif", "Inactif"], required: true },
            { name: "pictureUrl", label: "Photo (URL HTTP/HTTPS)", type: "url", required: false }
        ]
    },
    classes: {
        title: "Classes",
        singular: "classe",
        icon: "fa-school",
        fields: [
            { name: "name", label: "Nom de la classe", type: "text", required: true },
            { name: "level", label: "Niveau", type: "text", required: true },
            { name: "capacity", label: "Capacité", type: "number", min: 1, required: true },
            { name: "teacherId", label: "Responsable", type: "select", source: "teachers", required: false }
        ]
    },
    subjects: {
        title: "Matières",
        singular: "matière",
        icon: "fa-book-open",
        fields: [
            { name: "name", label: "Nom de la matière", type: "text", required: true },
            { name: "code", label: "Code", type: "text", required: true },
            { name: "coefficient", label: "Coefficient", type: "number", min: 1, max: 10, required: true },
            { name: "teacherId", label: "Enseignant", type: "select", source: "teachers", required: false }
        ]
    },
    grades: {
        title: "Notes",
        singular: "note",
        icon: "fa-chart-simple",
        fields: [
            { name: "studentId", label: "Étudiant", type: "select", source: "students", required: true },
            { name: "subjectId", label: "Matière", type: "select", source: "subjects", required: true },
            { name: "score", label: "Note / 20", type: "number", min: 0, max: 20, step: 0.01, required: true },
            { name: "semester", label: "Semestre", type: "select", options: ["Semestre 1", "Semestre 2"], required: true }
        ]
    }
};

const seedData = {
    students: [
        { id: "s1", name: "Inès Benali", email: "ines@example.com", phone: "0612345678", classId: "c1", status: "Actif", pictureUrl: "" },
        { id: "s2", name: "Youssef Amrani", email: "youssef@example.com", phone: "0623456789", classId: "c1", status: "Actif", pictureUrl: "" },
        { id: "s3", name: "Sara Idrissi", email: "sara@example.com", phone: "0634567890", classId: "c2", status: "Actif", pictureUrl: "" }
    ],
    teachers: [
        { id: "t1", name: "Pr. Nadia El Mansouri", email: "nadia@example.com", phone: "0667788990", specialty: "Développement Web", status: "Actif", pictureUrl: "" },
        { id: "t2", name: "Pr. Karim Alaoui", email: "karim@example.com", phone: "0678899001", specialty: "Bases de données", status: "Actif", pictureUrl: "" }
    ],
    classes: [
        { id: "c1", name: "3IIR G1", level: "3ème année", capacity: 35, teacherId: "t1" },
        { id: "c2", name: "3IIR G2", level: "3ème année", capacity: 35, teacherId: "t2" }
    ],
    subjects: [
        { id: "sub1", name: "Développement JavaScript", code: "JS-301", coefficient: 4, teacherId: "t1" },
        { id: "sub2", name: "Bases de données", code: "DB-302", coefficient: 3, teacherId: "t2" }
    ],
    grades: [
        { id: "g1", studentId: "s1", subjectId: "sub1", score: 17.5, semester: "Semestre 1" },
        { id: "g2", studentId: "s2", subjectId: "sub1", score: 14, semester: "Semestre 1" },
        { id: "g3", studentId: "s3", subjectId: "sub2", score: 16, semester: "Semestre 1" }
    ]
};

let currentEntity = "dashboard";
let editingId = null;
let modalTrigger = null;
let confirmResolver = null;
let confirmTrigger = null;

function initStorage() {
    STORAGE_KEYS.forEach((key) => {
        if (localStorage.getItem(key) === null) {
            localStorage.setItem(key, JSON.stringify(seedData[key]));
        }
    });
}

function validateStorage() {
    try {
        return STORAGE_KEYS.every((key) => {
            const value = localStorage.getItem(key);
            if (value === null) return false;
            const parsed = JSON.parse(value);
            return Array.isArray(parsed);
        });
    } catch (error) {
        return false;
    }
}

function readData(key) {
    if (!validateStorage()) {
        throw new Error("Les données locales sont invalides.");
    }
    return JSON.parse(localStorage.getItem(key));
}

function writeData(key, data) {
    const snapshot = localStorage.getItem(key);
    try {
        localStorage.setItem(key, JSON.stringify(data));
        if (!validateStorage()) throw new Error("Validation impossible");
    } catch (error) {
        if (snapshot !== null) localStorage.setItem(key, snapshot);
        throw error;
    }
}

async function resetStorage() {
    const confirmed = await requestConfirmation(
        "Réinitialiser les données ?",
        "Toutes les données locales seront remplacées par les exemples initiaux."
    );
    if (!confirmed) return;
    const snapshots = {};
    STORAGE_KEYS.forEach((key) => {
        snapshots[key] = localStorage.getItem(key);
        localStorage.removeItem(key);
    });
    try {
        initStorage();
        showToast("Données réinitialisées");
        renderAll();
    } catch (error) {
        STORAGE_KEYS.forEach((key) => {
            if (snapshots[key] !== null) localStorage.setItem(key, snapshots[key]);
        });
        showToast("Réinitialisation impossible", "error");
    }
}

function createId(prefix) {
    return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function getName(key, id) {
    if (!id) return "—";
    const item = readData(key).find((entry) => entry.id === id);
    return item ? escapeHtml(item.name) : "Non trouvé";
}

function isValidPictureUrl(value) {
    if (!value) return true;
    try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
    } catch (error) {
        return false;
    }
}

function createRecord(entity, record) {
    if (!validateStorage()) throw new Error("Stockage invalide");
    const data = readData(entity);
    data.push({ id: createId(entity[0]), ...record });
    writeData(entity, data);
}

function updateRecord(entity, id, record) {
    if (!validateStorage()) throw new Error("Stockage invalide");
    const data = readData(entity);
    const index = data.findIndex((item) => item.id === id);
    if (index < 0) throw new Error("Enregistrement introuvable");
    data[index] = { ...data[index], ...record };
    writeData(entity, data);
}

function deleteRecord(entity, id) {
    if (!validateStorage()) throw new Error("Stockage invalide");
    const data = readData(entity);
    const next = data.filter((item) => item.id !== id);
    if (next.length === data.length) throw new Error("Enregistrement introuvable");
    writeData(entity, next);
}

function getSummary(entity, record) {
    if (entity === "students") return `${record.email} · ${getName("classes", record.classId)}`;
    if (entity === "teachers") return `${record.specialty} · ${record.email}`;
    if (entity === "classes") return `${record.level} · ${record.capacity} places`;
    if (entity === "subjects") return `${record.code} · Coeff. ${record.coefficient}`;
    if (entity === "grades") return `${getName("subjects", record.subjectId)} · ${record.semester}`;
    return "";
}

function getTableColumns(entity) {
    if (entity === "students") return ["Nom", "Email", "Classe", "Statut"];
    if (entity === "teachers") return ["Nom", "Spécialité", "Email", "Statut"];
    if (entity === "classes") return ["Classe", "Niveau", "Capacité", "Responsable"];
    if (entity === "subjects") return ["Matière", "Code", "Coefficient", "Enseignant"];
    if (entity === "grades") return ["Étudiant", "Matière", "Note", "Semestre"];
    return [];
}

function getTableRow(entity, record) {
    if (entity === "students") {
        return [escapeHtml(record.name), escapeHtml(record.email), getName("classes", record.classId), statusBadge(record.status)];
    }
    if (entity === "teachers") {
        return [escapeHtml(record.name), escapeHtml(record.specialty), escapeHtml(record.email), statusBadge(record.status)];
    }
    if (entity === "classes") {
        return [escapeHtml(record.name), escapeHtml(record.level), record.capacity, getName("teachers", record.teacherId)];
    }
    if (entity === "subjects") {
        return [escapeHtml(record.name), escapeHtml(record.code), record.coefficient, getName("teachers", record.teacherId)];
    }
    if (entity === "grades") {
        return [getName("students", record.studentId), getName("subjects", record.subjectId), `<strong>${Number(record.score).toFixed(2)} / 20</strong>`, escapeHtml(record.semester)];
    }
    return [];
}

function statusBadge(status) {
    const active = status === "Actif";
    return `<span class="status-badge ${active ? "is-active" : "is-inactive"}">${escapeHtml(status)}</span>`;
}

function renderEntitySection(entity) {
    const config = entityConfig[entity];
    const section = document.getElementById(`${entity}-section`);
    const data = readData(entity);
    const columns = getTableColumns(entity);
    section.innerHTML = `
        <div class="section-heading">
            <div>
                <span class="eyebrow">Gestion / ${config.title}</span>
                <h1>${config.title}</h1>
                <p>${data.length} ${config.singular}${data.length > 1 ? "s" : ""} dans le système</p>
            </div>
            <button class="btn-primary" data-action="add" data-entity="${entity}">
                <i class="fas fa-plus"></i> Ajouter
            </button>
        </div>
        <div class="content-panel">
            <div class="toolbar">
                <label class="search-box">
                    <i class="fas fa-search"></i>
                    <span class="sr-only">Rechercher</span>
                    <input type="search" data-search="${entity}" placeholder="Rechercher...">
                </label>
                <span class="result-count">${data.length} résultat${data.length > 1 ? "s" : ""}</span>
            </div>
            <div class="table-wrap">
                <table>
                    <thead><tr>${columns.map((column) => `<th>${column}</th>`).join("")}<th>Actions</th></tr></thead>
                    <tbody data-table="${entity}">
                        ${renderTableRows(entity, data)}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function renderTableRows(entity, data) {
    if (!data.length) {
        return `<tr><td colspan="${getTableColumns(entity).length + 1}" class="empty-state">Aucune donnée pour le moment.</td></tr>`;
    }
    return data.map((record) => `
        <tr>
            ${getTableRow(entity, record).map((cell) => `<td>${cell}</td>`).join("")}
            <td>
                <div class="row-actions">
                    <button class="icon-btn" data-action="edit" data-entity="${entity}" data-id="${escapeHtml(record.id)}" aria-label="Modifier">
                        <i class="fas fa-pencil"></i>
                    </button>
                    <button class="icon-btn danger" data-action="delete" data-entity="${entity}" data-id="${escapeHtml(record.id)}" aria-label="Supprimer">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join("");
}

function renderDashboard() {
    const students = readData("students");
    const teachers = readData("teachers");
    const classes = readData("classes");
    const subjects = readData("subjects");
    const grades = readData("grades");
    const average = grades.length ? grades.reduce((sum, grade) => sum + Number(grade.score), 0) / grades.length : 0;
    const activeStudents = students.filter((student) => student.status === "Actif").length;
    const kpis = [
        ["Étudiants", students.length, "fa-user-graduate", "students"],
        ["Enseignants", teachers.length, "fa-chalkboard-user", "teachers"],
        ["Classes", classes.length, "fa-school", "classes"],
        ["Matières", subjects.length, "fa-book-open", "subjects"],
        ["Moyenne générale", average.toFixed(1), "fa-chart-line", "grades"]
    ];

    document.querySelector(".kpi-cards").innerHTML = kpis.map(([label, value, icon, entity], index) => `
        <button class="kpi-card" data-nav="${entity}" style="--delay:${index * 60}ms">
            <span class="kpi-icon"><i class="fas ${icon}"></i></span>
            <span class="kpi-value">${value}</span>
            <span class="kpi-label">${label}</span>
            <span class="kpi-arrow"><i class="fas fa-arrow-right"></i></span>
        </button>
    `).join("");

    const classCounts = classes.map((classItem) => ({
        label: classItem.name,
        value: students.filter((student) => student.classId === classItem.id).length
    }));
    const subjectAverages = subjects.map((subject) => {
        const values = grades.filter((grade) => grade.subjectId === subject.id).map((grade) => Number(grade.score));
        return { label: subject.code, value: values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0 };
    });
    const statusData = [
        { label: "Actifs", value: activeStudents, color: "var(--accent)" },
        { label: "Inactifs", value: students.length - activeStudents, color: "var(--ink-soft)" }
    ];
    const gradeBands = [
        { label: "0–10", value: grades.filter((grade) => Number(grade.score) < 10).length },
        { label: "10–14", value: grades.filter((grade) => Number(grade.score) >= 10 && Number(grade.score) < 14).length },
        { label: "14–16", value: grades.filter((grade) => Number(grade.score) >= 14 && Number(grade.score) < 16).length },
        { label: "16–20", value: grades.filter((grade) => Number(grade.score) >= 16).length }
    ];

    document.querySelector(".charts-area").innerHTML = `
        <article class="chart-card chart-wide">
            <div class="chart-header"><div><span class="eyebrow">Vue d’ensemble</span><h2>Répartition par classe</h2></div><span class="chart-meta">${students.length} étudiants</span></div>
            ${barChart(classCounts)}
        </article>
        <article class="chart-card">
            <div class="chart-header"><div><span class="eyebrow">Performance</span><h2>Moyennes par matière</h2></div></div>
            ${barChart(subjectAverages, true)}
        </article>
        <article class="chart-card">
            <div class="chart-header"><div><span class="eyebrow">Population</span><h2>Statut des étudiants</h2></div></div>
            ${donutChart(statusData, students.length)}
        </article>
        <article class="chart-card chart-wide">
            <div class="chart-header"><div><span class="eyebrow">Évaluation</span><h2>Distribution des notes</h2></div><span class="chart-meta">${grades.length} notes</span></div>
            ${barChart(gradeBands)}
        </article>
        <article class="chart-card">
            <div class="chart-header"><div><span class="eyebrow">Capacité</span><h2>Classes & places</h2></div></div>
            ${capacityChart(classes, students)}
        </article>
    `;
}

function barChart(items, normalized = false) {
    if (!items.length) return `<div class="empty-state">Aucune donnée.</div>`;
    const max = normalized ? 20 : Math.max(...items.map((item) => item.value), 1);
    return `<div class="bar-chart">${items.map((item) => `
        <div class="bar-item">
            <div class="bar-track"><span style="height:${Math.max((item.value / max) * 100, 4)}%"></span></div>
            <strong>${Number(item.value).toFixed(normalized ? 1 : 0)}</strong>
            <small>${escapeHtml(item.label)}</small>
        </div>
    `).join("")}</div>`;
}

function donutChart(items, total) {
    const active = total ? (items[0].value / total) * 100 : 0;
    return `<div class="donut-layout">
        <div class="donut" style="--active:${active}%"><span>${total}</span><small>total</small></div>
        <div class="legend">${items.map((item) => `<div><i style="background:${item.color}"></i><span>${item.label}</span><strong>${item.value}</strong></div>`).join("")}</div>
    </div>`;
}

function capacityChart(classes, students) {
    return `<div class="capacity-list">${classes.map((classItem) => {
        const count = students.filter((student) => student.classId === classItem.id).length;
        const percent = Math.min((count / classItem.capacity) * 100, 100);
        return `<div><span>${escapeHtml(classItem.name)}</span><strong>${count}/${classItem.capacity}</strong><div class="capacity-track"><i style="width:${percent}%"></i></div></div>`;
    }).join("")}</div>`;
}

function renderAll() {
    Object.keys(entityConfig).forEach(renderEntitySection);
    renderDashboard();
}

function showSection(sectionId) {
    document.querySelectorAll(".section, .dashboard-section").forEach((section) => {
        section.hidden = section.id !== `${sectionId}-section`;
    });
    document.querySelectorAll(".sidebar-nav a").forEach((link) => {
        const active = link.dataset.section === sectionId;
        link.classList.toggle("active", active);
        link.setAttribute("aria-current", active ? "page" : "false");
    });
    currentEntity = sectionId;
    const labels = {
        dashboard: "Tableau de bord",
        students: "Étudiants",
        teachers: "Enseignants",
        classes: "Classes",
        subjects: "Matières",
        grades: "Notes"
    };
    document.getElementById("current-page").textContent = labels[sectionId];
    document.querySelector(".main-content").scrollTo({ top: 0, behavior: "smooth" });
}

function openModal(entity, id = null) {
    modalTrigger = document.activeElement;
    editingId = id;
    const config = entityConfig[entity];
    const record = id ? readData(entity).find((item) => item.id === id) : null;
    const modal = document.getElementById("entity-modal");
    document.getElementById("modal-title").textContent = id ? `Modifier ${config.singular}` : `Ajouter ${config.singular}`;
    const form = document.getElementById("modal-form");
    form.dataset.entity = entity;
    form.innerHTML = `
        <div class="form-grid">${config.fields.map((field) => renderField(field, record)).join("")}</div>
        <div class="modal-actions">
            <button type="button" class="btn-secondary" id="modal-cancel">Annuler</button>
            <button type="submit" class="btn-primary">Enregistrer</button>
        </div>
    `;
    document.getElementById("modal-cancel").addEventListener("click", closeModal);
    modal.hidden = false;
    document.body.classList.add("modal-open");
    modal.querySelector("input, select")?.focus();
}

function renderField(field, record) {
    const value = record?.[field.name] ?? "";
    const required = field.required ? "required" : "";
    let control;
    if (field.type === "select") {
        const options = field.options ? field.options.map((option) => ({ id: option, name: option })) : readData(field.source);
        control = `<select id="field-${field.name}" name="${field.name}" ${required}>
            <option value="">Sélectionner...</option>
            ${options.map((option) => `<option value="${escapeHtml(option.id)}" ${String(value) === String(option.id) ? "selected" : ""}>${escapeHtml(option.name)}</option>`).join("")}
        </select>`;
    } else {
        control = `<input id="field-${field.name}" name="${field.name}" type="${field.type}" value="${escapeHtml(value)}"
            ${required} ${field.min !== undefined ? `min="${field.min}"` : ""} ${field.max !== undefined ? `max="${field.max}"` : ""}
            ${field.step !== undefined ? `step="${field.step}"` : ""}>`;
    }
    return `<div class="form-field"><label for="field-${field.name}">${field.label}</label>${control}</div>`;
}

function closeModal() {
    document.getElementById("entity-modal").hidden = true;
    document.body.classList.remove("modal-open");
    editingId = null;
    modalTrigger?.focus();
    modalTrigger = null;
}

async function handleDelete(entity, id) {
    const record = readData(entity).find((item) => item.id === id);
    if (!record) return;
    const confirmed = await requestConfirmation(
        "Supprimer cet enregistrement ?",
        `« ${record.name || record.code || record.id} » sera supprimé définitivement.`
    );
    if (!confirmed) return;
    const dependencyMap = {
        students: [["grades", "studentId", "notes"]],
        teachers: [["classes", "teacherId", "classes"], ["subjects", "teacherId", "matières"]],
        classes: [["students", "classId", "étudiants"]],
        subjects: [["grades", "subjectId", "notes"]]
    };
    const blockedBy = (dependencyMap[entity] || []).find(([key, field]) =>
        readData(key).some((item) => item[field] === id)
    );
    if (blockedBy) {
        showToast(`Suppression impossible : des ${blockedBy[2]} utilisent cet enregistrement.`, "error");
        return;
    }
    try {
        deleteRecord(entity, id);
        renderAll();
        showToast("Enregistrement supprimé");
    } catch (error) {
        showToast(error.message, "error");
    }
}

function filterTable(entity, query) {
    const normalized = query.trim().toLocaleLowerCase();
    const data = readData(entity).filter((record) => {
        const searchable = [record.name, record.email, record.specialty, record.code, record.level, record.semester, getSummary(entity, record)]
            .filter(Boolean).join(" ").toLocaleLowerCase();
        return searchable.includes(normalized);
    });
    const tbody = document.querySelector(`[data-table="${entity}"]`);
    tbody.innerHTML = renderTableRows(entity, data);
    const count = document.querySelector(`[data-search="${entity}"]`)?.closest(".toolbar")?.querySelector(".result-count");
    if (count) count.textContent = `${data.length} résultat${data.length > 1 ? "s" : ""}`;
}

function showToast(message, type = "success") {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.dataset.type = type;
    toast.hidden = false;
    window.clearTimeout(showToast.timeout);
    showToast.timeout = window.setTimeout(() => { toast.hidden = true; }, 3200);
}

function requestConfirmation(title, message) {
    confirmTrigger = document.activeElement;
    const dialog = document.getElementById("confirm-dialog");
    document.getElementById("confirm-title").textContent = title;
    document.getElementById("confirm-message").textContent = message;
    dialog.hidden = false;
    document.body.classList.add("modal-open");
    document.getElementById("confirm-cancel").focus();
    return new Promise((resolve) => {
        confirmResolver = resolve;
    });
}

function closeConfirmation(confirmed = false) {
    const dialog = document.getElementById("confirm-dialog");
    dialog.hidden = true;
    document.body.classList.remove("modal-open");
    const resolve = confirmResolver;
    confirmResolver = null;
    resolve?.(confirmed);
    confirmTrigger?.focus();
    confirmTrigger = null;
}

function initNavigation() {
    initStorage();
    if (!validateStorage()) {
        showToast("Impossible de valider les données locales", "error");
        return;
    }
    renderAll();
    showSection("dashboard");

    document.querySelector(".sidebar-nav").addEventListener("click", (event) => {
        const link = event.target.closest("[data-section]");
        if (!link) return;
        event.preventDefault();
        showSection(link.dataset.section);
    });

    document.addEventListener("click", (event) => {
        const action = event.target.closest("[data-action]");
        if (action) {
            if (action.dataset.action === "add") openModal(action.dataset.entity);
            if (action.dataset.action === "edit") openModal(action.dataset.entity, action.dataset.id);
            if (action.dataset.action === "delete") handleDelete(action.dataset.entity, action.dataset.id);
        }
        const nav = event.target.closest("[data-nav]");
        if (nav) showSection(nav.dataset.nav);
    });

    document.addEventListener("input", (event) => {
        if (event.target.matches("[data-search]")) filterTable(event.target.dataset.search, event.target.value);
    });

    document.getElementById("modal-form").addEventListener("submit", (event) => {
        event.preventDefault();
        const entity = event.target.dataset.entity;
        const config = entityConfig[entity];
        const values = Object.fromEntries(new FormData(event.target).entries());
        const pictureField = config.fields.find((field) => field.name === "pictureUrl");
        if (pictureField && !isValidPictureUrl(values.pictureUrl)) {
            showToast("L’URL de la photo doit commencer par http:// ou https://", "error");
            return;
        }
        config.fields.forEach((field) => {
            if (field.type === "number") values[field.name] = Number(values[field.name]);
        });
        try {
            const wasEditing = Boolean(editingId);
            if (editingId) updateRecord(entity, editingId, values);
            else createRecord(entity, values);
            closeModal();
            renderAll();
            showSection(entity);
            showToast(wasEditing ? "Modification enregistrée" : "Enregistrement ajouté");
        } catch (error) {
            showToast(error.message, "error");
        }
    });

    document.getElementById("modal-close").addEventListener("click", closeModal);
    document.getElementById("modal-backdrop").addEventListener("click", closeModal);
    document.getElementById("confirm-cancel").addEventListener("click", () => closeConfirmation(false));
    document.getElementById("confirm-accept").addEventListener("click", () => closeConfirmation(true));
    document.getElementById("confirm-backdrop").addEventListener("click", () => closeConfirmation(false));
    document.getElementById("reset-data").addEventListener("click", resetStorage);
    document.getElementById("logout-btn").addEventListener("click", deconnecterUtilisateur);
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !document.getElementById("entity-modal").hidden) closeModal();
        if (event.key === "Escape" && !document.getElementById("confirm-dialog").hidden) closeConfirmation(false);
    });
}
