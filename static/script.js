let language = "en";
let auth = "";
let user = null;
let testDate = "2027-01-04";

let managers = [];
let delegations = [];
let requests = [];

let session = 0;
let busy = false;

const $ = id => document.getElementById(id);

const datePickers = {};


// ========================================
// English and Arabic translations
// ========================================

const translations = {

    title: ["Approval Delegation", "تفويض الموافقات"],
    portal: ["Employee services", "خدمات الموظفين"],
    prototype: ["WORK SAMPLE · MVP", "نموذج عمل تجريبي"],

    heroTitle: [
        "Keep work moving.",
        "استمرارية العمل دون تأخير."
    ],

    heroText: [
        "Delegate approvals with confidence, even when a manager is away.",
        "فوّض الموافقات بسهولة لضمان استمرار العمل أثناء غياب المدير."
    ],

    demoNotice: [
        "Demonstration environment · Fictional employee data",
        "بيئة تجريبية · بيانات موظفين افتراضية"
    ],

    welcome: ["WELCOME", "أهلًا بك"],

    login: [
        "Sign in to your workspace",
        "تسجيل الدخول إلى مساحتك"
    ],

    loginHint: [
        "Choose a demo account to explore the application.",
        "اختر حسابًا تجريبيًا لاستكشاف التطبيق."
    ],

    username: ["Username", "اسم المستخدم"],
    password: ["Password", "كلمة المرور"],
    loginButton: ["Sign in", "تسجيل الدخول"],
    demoAccounts: ["Demo accounts", "الحسابات التجريبية"],
    logout: ["Sign out", "تسجيل الخروج"],

    workspaceLabel: ["WORKSPACE", "مساحة العمل"],
    overview: ["Overview", "نظرة عامة"],
    newDelegation: ["Create delegation", "إنشاء تفويض"],
    delegations: ["Delegations", "التفويضات"],
    approvals: ["Approvals inbox", "قائمة الموافقات"],
    myRequests: ["My leave requests", "طلبات إجازاتي"],

    Manager: ["Manager", "مدير"],
    Employee: ["Employee", "موظف"],

    managerDashboard: [
        "Manager workspace",
        "مساحة المدير"
    ],

    employeeDashboard: [
        "Employee workspace",
        "مساحة الموظف"
    ],

    hello: ["Welcome, ", "مرحبًا، "],

    managerSubtitle: [
        "Manage your approvals and keep requests moving.",
        "أدر الموافقات وحافظ على استمرارية إنجاز الطلبات."
    ],

    employeeSubtitle: [
        "Track the status of your own leave requests.",
        "تابع حالة طلبات الإجازة الخاصة بك."
    ],

    demoMode: ["DEMO MODE", "الوضع التجريبي"],

    testDate: ["Test date", "تاريخ الاختبار"],

    testHint: [
        "Change the effective date to test delegation validity.",
        "غيّر تاريخ الاختبار للتحقق من سريان التفويض."
    ],

    apply: ["Apply", "تطبيق"],

    before: [
        "Before · Jan 2",
        "قبل التفويض · 2 يناير"
    ],

    during: [
        "During · Jan 4",
        "أثناء التفويض · 4 يناير"
    ],

    after: [
        "Return · Jan 7",
        "يوم العودة · 7 يناير"
    ],

    presetHint: [
        "Presets assume a Jan 3–7, 2027 delegation.",
        "تفترض الخيارات السريعة تفويضًا من 3 إلى 7 يناير 2027."
    ],

    createHint: [
        "Assign another manager for a specific period.",
        "فوّض مديرًا آخر خلال مدة محددة."
    ],

    delegate: ["Delegate manager", "المدير المفوض"],
    start: ["Start date", "تاريخ البداية"],
    returnDate: ["Return date", "تاريخ العودة"],

    dateRule: [
        "The return date is not included in the delegation period.",
        "تاريخ العودة غير مشمول في فترة التفويض."
    ],

    save: ["Save delegation", "حفظ التفويض"],

    delegationHint: [
        "Incoming and outgoing assignments.",
        "التفويضات الواردة والصادرة."
    ],

    approvalsHint: [
        "Direct and currently delegated requests.",
        "الطلبات المباشرة والطلبات المفوضة السارية."
    ],

    myHint: [
        "Your requests and their current status.",
        "طلباتك الشخصية وحالتها الحالية."
    ],

    total: ["Total requests", "إجمالي الطلبات"],
    pending: ["Pending requests", "الطلبات المعلقة"],
    delegatedCount: ["Delegated requests", "الطلبات المفوضة"],
    approvedCount: ["Approved requests", "الطلبات المعتمدة"],

    Pending: ["Pending", "قيد الانتظار"],
    Approved: ["Approved", "تمت الموافقة"],
    Rejected: ["Rejected", "مرفوض"],

    Active: ["Active", "ساري"],
    Inactive: ["Inactive", "غير ساري"],

    Direct: ["Direct", "مباشر"],
    Delegated: ["Delegated", "مفوّض"],

    Annual: ["Annual leave", "إجازة سنوية"],
    Sick: ["Sick leave", "إجازة مرضية"],
    Emergency: ["Emergency leave", "إجازة طارئة"],

    Approve: ["Approve", "موافقة"],
    Reject: ["Reject", "رفض"],

    empty: [
        "No records to display",
        "لا توجد سجلات للعرض"
    ],

    selectManager: [
        "Select a manager",
        "اختر مديرًا"
    ],

    originalManager: [
        "Original manager",
        "المدير المسؤول"
    ],

    loginError: [
        "Invalid username or password.",
        "اسم المستخدم أو كلمة المرور غير صحيحة."
    ],

    error: [
        "Unable to complete the request. Please try again.",
        "تعذر تنفيذ العملية. يرجى المحاولة مجددًا."
    ],

    invalidDates: [
        "Return date must be after start date.",
        "يجب أن يكون تاريخ العودة بعد تاريخ البداية."
    ],

    invalidFormat: [
        "Please select valid start and return dates.",
        "يرجى اختيار تاريخ بداية وعودة صحيحين."
    ],

    invalidTestDate: [
        "Please select a valid test date.",
        "يرجى اختيار تاريخ اختبار صحيح."
    ],

    selectError: [
        "Please select another manager.",
        "يرجى اختيار مدير آخر."
    ],

    selfError: [
        "You cannot delegate approvals to yourself.",
        "لا يمكنك تفويض الموافقات لنفسك."
    ],

    overlappingDelegation: [
        "A delegation already exists for this period.",
        "يوجد تفويض بالفعل خلال هذه الفترة."
    ],

    saved: [
        "Delegation saved successfully.",
        "تم حفظ التفويض بنجاح."
    ],

    decisionSaved: [
        "Decision saved successfully.",
        "تم حفظ القرار بنجاح."
    ],

    notAuthorized: [
        "You are not authorized to perform this action.",
        "ليس لديك صلاحية لتنفيذ هذا الإجراء."
    ],

    alreadyProcessed: [
        "This request has already been processed.",
        "تم اتخاذ قرار بشأن هذا الطلب مسبقًا."
    ],

    refreshError: [
        "Saved successfully, but the dashboard could not refresh.",
        "تم الحفظ بنجاح، ولكن تعذر تحديث لوحة التحكم."
    ],

    Ahmed: ["Ahmed", "أحمد"],
    Khalid: ["Khalid", "خالد"],
    Sara: ["Sara", "سارة"],
    Noura: ["Noura", "نورة"],
    Omar: ["Omar", "عمر"],
Reem: ["Reem", "ريم"],
Faisal: ["Faisal", "فيصل"],
Abdullah: ["Abdullah", "عبدالله"],
Huda: ["Huda", "هدى"],
Mohammed: ["Mohammed", "محمد"]
};


// ========================================
// Helper functions
// ========================================

function t(key) {

    return translations[key]
        ? translations[key][language === "ar" ? 1 : 0]
        : key;

}


function el(tag, cls, text) {

    const element = document.createElement(tag);

    if (cls) {
        element.className = cls;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;

}


// ========================================
// Feedback messages
// ========================================

function initializeMessages() {

    const form = $("delegationForm");

    if (!$("delegationMessage")) {

        const feedback = document.createElement("div");

        feedback.id = "delegationMessage";
        feedback.className = "feedback";

        feedback.setAttribute("role", "status");
        feedback.setAttribute("aria-live", "polite");

        const saveButton = form.querySelector("button");

        form.insertBefore(feedback, saveButton);

    }

}


function message(key, error = false, target = "message") {

    const element = $(target);

    if (!element) return;

    element.dataset.key = key;

    element.textContent = key ? t(key) : "";

    element.classList.toggle("error", error);

    if (key && error) {

        element.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });

    }

}


function delegationMessage(key, error = false) {

    message(key, error, "delegationMessage");

}


function clearDateErrors() {

    for (const id of ["startDate", "returnDate"]) {

        $(id).style.borderColor = "";

        $(id).style.boxShadow = "";

        $(id).removeAttribute("aria-invalid");

    }

}


function highlightDateErrors() {

    for (const id of ["startDate", "returnDate"]) {

        $(id).style.borderColor = "#b83f54";

        $(id).style.boxShadow =
            "0 0 0 2px #b83f5420";

        $(id).setAttribute("aria-invalid", "true");

    }

}


// ========================================
// Date validation
// ========================================

function validDate(value) {

    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    if (value.startsWith("0000")) {
        return false;
    }

    const date = new Date(value + "T00:00:00Z");

    return !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value;

}


// ========================================
// English date pickers
// ========================================

function initializeDatePickers() {

    ["testDate", "startDate", "returnDate"].forEach(id => {

        const input = $(id);
        const initialDate = input.value;

        input.type = "text";
        input.dir = "ltr";
        input.lang = "en";
        input.placeholder = "YYYY-MM-DD";
        input.autocomplete = "off";

        // Fallback if Flatpickr cannot load
        if (typeof flatpickr !== "function") {

            input.readOnly = false;
            input.value = initialDate;

            return;

        }

        datePickers[id] = flatpickr(input, {

            locale: "en",

            dateFormat: "Y-m-d",

            defaultDate: initialDate || null,

            allowInput: false,

            disableMobile: true,

            clickOpens: true,

            monthSelectorType: "dropdown",

            onReady: function(selectedDates, dateStr, instance) {

                instance.calendarContainer
                    .setAttribute("dir", "ltr");

                instance.calendarContainer
                    .setAttribute("lang", "en");

            },

            onChange: function() {

                if (id === "startDate" || id === "returnDate") {

                    clearDateErrors();

                    delegationMessage("");

                }

            }

        });

    });

}


function setDateValue(id, value) {

    if (datePickers[id]) {

        if (value) {

            datePickers[id].setDate(value, false, "Y-m-d");

        } else {

            datePickers[id].clear(false);

        }

    } else {

        $(id).value = value;

    }

}


function resetDelegationForm() {

    $("delegationForm").reset();

    setDateValue("startDate", "");

    setDateValue("returnDate", "");

    $("delegate").value = "";

    clearDateErrors();

}


// ========================================
// API requests
// ========================================

async function api(path, method = "GET", data) {

    const options = {

        method: method,

        headers: {

            Authorization: "Basic " + auth,

            "Content-Type": "application/json"

        }

    };

    if (data !== undefined) {

        options.body = JSON.stringify(data);

    }

    const response = await fetch(path, options);

    const result = await response.json();

    if (!response.ok) {

        const error = new Error(

            typeof result.detail === "string"

                ? result.detail

                : "Request failed"

        );

        error.status = response.status;

        throw error;

    }

    return result;

}


// ========================================
// Error handling
// ========================================

function errorKey(error) {

    if (error.status === 401) {

        return "loginError";

    }

    if (error.status === 403) {

        return "notAuthorized";

    }

    // NEW: Overlapping or duplicate delegation
    if (error.status === 409) {

        return "overlappingDelegation";

    }

    const detail = String(error.message).toLowerCase();

    if (
        detail.includes("return date") &&
        detail.includes("start date")
    ) {

        return "invalidDates";

    }

    if (detail.includes("yourself")) {

        return "selfError";

    }

    if (detail.includes("another manager")) {

        return "selectError";

    }

    if (detail.includes("already processed")) {

        return "alreadyProcessed";

    }

    return "error";

}


// ========================================
// Language and RTL
// ========================================

function renderLanguage() {

    document.documentElement.lang = language;

    document.documentElement.dir =
        language === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-i]").forEach(element => {

        element.textContent = t(element.dataset.i);

    });

    document.querySelectorAll(".language").forEach(button => {

        button.textContent =
            language === "en" ? "العربية" : "English";

    });

    for (const option of $("username").options) {

        option.textContent = t(option.value);

    }

    for (const id of [
        "message",
        "loginMessage",
        "delegationMessage"
    ]) {

        const element = $(id);

        if (element && element.dataset.key) {

            element.textContent = t(element.dataset.key);

        }

    }

}


function changeLanguage() {

    language = language === "en" ? "ar" : "en";

    renderLanguage();

    if (user) {

        render();

    }

}


// ========================================
// Logout
// ========================================

function logout() {

    session++;

    auth = "";
    user = null;
    busy = false;

    managers = [];
    delegations = [];
    requests = [];

    $("password").value = "";

    $("workspace").hidden = true;

    $("loginView").hidden = false;

    $("approvals").replaceChildren();

    $("delegations").replaceChildren();

    $("stats").replaceChildren();

    resetDelegationForm();

    $("delegationForm")
        .querySelector("button").disabled = false;

    testDate = "2027-01-04";

    setDateValue("testDate", testDate);

    Object.values(datePickers).forEach(picker => {

        picker.close();

    });

    message("");

    message("", false, "loginMessage");

    delegationMessage("");

    window.scrollTo(0, 0);

}


// ========================================
// Login
// ========================================

$("loginForm").onsubmit = async event => {

    event.preventDefault();

    const token = ++session;

    const button = event.currentTarget.querySelector("button");

    button.disabled = true;

    auth = btoa(

        $("username").value + ":" + $("password").value

    );

    message("", false, "loginMessage");

    try {

        const account = await api("/api/me");

        if (token !== session) return;

        user = account;

        await refresh();

        if (token !== session) return;

        $("loginView").hidden = true;

        $("workspace").hidden = false;

        $("password").value = "";

        window.scrollTo(0, 0);

    } catch (error) {

        if (token !== session) return;

        user = null;

        auth = "";

        message(errorKey(error), true, "loginMessage");

    } finally {

        button.disabled = false;

    }

};


// ========================================
// Role-based dashboard
// ========================================

function renderProfile() {

    const isManager = user.role === "Manager";

    $("currentUser").textContent = t(user.name);

    $("currentRole").textContent = t(user.role);

    $("avatar").textContent = t(user.name).charAt(0);

    $("dashboardTitle").textContent = t(

        isManager
            ? "managerDashboard"
            : "employeeDashboard"

    );

    $("greeting").textContent =
        t("hello") + t(user.name);

    $("dashboardSubtitle").textContent = t(

        isManager
            ? "managerSubtitle"
            : "employeeSubtitle"

    );

    for (const id of [
        "managerNav",
        "managerGrid",
        "testPanel"
    ]) {

        $(id).hidden = !isManager;

    }

    for (const id of [
        "navRequests",
        "approvalsTitle"
    ]) {

        $(id).dataset.i =
            isManager ? "approvals" : "myRequests";

        $(id).textContent = t($(id).dataset.i);

    }

    $("requestsHint").textContent = t(

        isManager ? "approvalsHint" : "myHint"

    );

}


// ========================================
// Available managers
// ========================================

function renderManagers() {

    const select = $("delegate");

    const previous = select.value;

    select.replaceChildren();

    const placeholder = el(
        "option", "", t("selectManager")
    );

    placeholder.value = "";

    placeholder.disabled = true;

    select.append(placeholder);

    for (const manager of managers) {

        if (Number(manager.id) === Number(user.id)) {
            continue;
        }

        const option = el(

            "option", "", t(manager.name)

        );

        option.value = manager.id;

        select.append(option);

    }

    select.value = managers.some(

        manager =>
            String(manager.id) === previous &&
            Number(manager.id) !== Number(user.id)

    ) ? previous : "";

}


// ========================================
// UI components
// ========================================

function pill(value) {

    return el("span", "pill " + value, t(value));

}


function dateRange(start, end) {

    return el(

        "span",

        "iso",

        start + " → " + end

    );

}


function empty(container) {

    container.append(

        el("div", "empty", t("empty"))

    );

}


// ========================================
// Dashboard statistics
// ========================================

function renderStats() {

    const container = $("stats");

    container.replaceChildren();

    const metrics = [

        ["total", requests.length],

        [
            "pending",

            requests.filter(

                request => request.status === "Pending"

            ).length
        ],

        user.role === "Manager"

            ? [
                "delegatedCount",

                requests.filter(

                    request => request.source === "Delegated"

                ).length
            ]

            : [
                "approvedCount",

                requests.filter(

                    request => request.status === "Approved"

                ).length
            ]

    ];

    for (const [key, value] of metrics) {

        const card = el("div", "stat");

        card.append(

            el("span", "", t(key)),

            el("strong", "", value)

        );

        container.append(card);

    }

}


// ========================================
// Display delegations
// ========================================

function renderDelegations() {

    const container = $("delegations");

    container.replaceChildren();

    if (!delegations.length) {

        return empty(container);

    }

    for (const record of delegations) {

        const active =

            testDate >= record.start_date &&

            testDate < record.return_date;

        const card = el("article", "record");

        const head = el("div", "record-head");

        head.append(

            el(

                "strong",

                "record-title",

                t(record.manager_name) + " → " +

                t(record.delegate_name)

            ),

            pill(active ? "Active" : "Inactive")

        );

        const meta = el("div", "record-meta");

        meta.append(

            dateRange(

                record.start_date,

                record.return_date

            )

        );

        card.append(head, meta);

        container.append(card);

    }

}


// ========================================
// Display leave requests
// ========================================

function renderRequests() {

    const container = $("approvals");

    container.replaceChildren();

    if (!requests.length) {

        return empty(container);

    }

    for (const request of requests) {

        const card = el(

            "article",

            "record" +

            (request.source === "Delegated"
                ? " delegated"
                : "")

        );

        const head = el("div", "record-head");

        const title =

            "#" + request.id + " · " +

            (request.employee_name

                ? t(request.employee_name) + " · "

                : "") +

            t(request.leave_type);

        head.append(

            el("strong", "record-title", title),

            pill(request.status)

        );

        const meta = el("div", "record-meta");

        meta.append(

            dateRange(

                request.start_date,

                request.end_date

            )

        );

        if (request.source) {

            meta.append(pill(request.source));

            if (request.manager_name) {

                meta.append(

                    el(

                        "span",

                        "",

                        t("originalManager") + ": " +

                        t(request.manager_name)

                    )

                );

            }

        }

        card.append(head, meta);


        // Only authorized managers can see action buttons
        if (

            user.role === "Manager" &&

            request.can_approve &&

            request.status === "Pending"

        ) {

            const actions = el(

                "div", "record-actions"

            );

            const approve = el(

                "button", "approve", t("Approve")

            );

            const reject = el(

                "button", "reject", t("Reject")

            );

            approve.disabled = busy;

            reject.disabled = busy;

            approve.onclick = () =>

                makeDecision(request.id, "Approved");

            reject.onclick = () =>

                makeDecision(request.id, "Rejected");

            actions.append(approve, reject);

            card.append(actions);

        }

        container.append(card);

    }

}


// ========================================
// Render dashboard
// ========================================

function render() {

    if (!user) return;

    renderProfile();

    renderStats();

    if (user.role === "Manager") {

        renderManagers();

        renderDelegations();

    }

    renderRequests();

    document.querySelectorAll("[data-date]").forEach(button => {

        button.classList.toggle(

            "selected",

            button.dataset.date === testDate

        );

    });

}


// ========================================
// Fetch latest data
// ========================================

async function refresh() {

    if (!user) return;

    const token = session;

    let values;

    if (user.role === "Manager") {

        values = await Promise.all([

            api("/api/managers"),

            api("/api/delegations"),

            api(

                "/api/approvals?test_date=" +

                encodeURIComponent(testDate)

            )

        ]);

    } else {

        values = [

            [],

            [],

            await api("/api/my-requests")

        ];

    }

    if (token !== session) return;

    [managers, delegations, requests] = values;

    render();

}


// ========================================
// Disable approval buttons
// ========================================

function disableApprovalButtons(disabled) {

    document.querySelectorAll(".record-actions button")

        .forEach(button => {

            button.disabled = disabled;

        });

}


// ========================================
// Create delegation
// ========================================

$("delegationForm").noValidate = true;

$("delegationForm").onsubmit = async event => {

    event.preventDefault();

    if (busy) return;

    if (!user || user.role !== "Manager") {

        return delegationMessage("notAuthorized", true);

    }

    delegationMessage("");

    clearDateErrors();

    const start = $("startDate").value.trim();

    const end = $("returnDate").value.trim();

    const delegate = $("delegate").value;


    // Validate dates
    if (!validDate(start) || !validDate(end)) {

        highlightDateErrors();

        return delegationMessage("invalidFormat", true);

    }


    // Return date must be after start date
    if (end <= start) {

        highlightDateErrors();

        return delegationMessage("invalidDates", true);

    }


    // Validate selected manager
    if (!delegate) {

        return delegationMessage("selectError", true);

    }


    // Prevent self-delegation
    if (Number(delegate) === Number(user.id)) {

        return delegationMessage("selfError", true);

    }


    // NEW: Check overlapping delegations in the interface
    const existing = delegations.some(record =>

        Number(record.manager_id) === Number(user.id) &&

        record.start_date < end &&

        record.return_date > start

    );

    if (existing) {

        highlightDateErrors();

        return delegationMessage(
            "overlappingDelegation",
            true
        );

    }


    const token = session;

    const button = event.currentTarget.querySelector("button");

    button.disabled = true;

    busy = true;

    disableApprovalButtons(true);

    try {

        await api("/api/delegations", "POST", {

            delegate_id: Number(delegate),

            start_date: start,

            return_date: end

        });

        if (token !== session) return;

        resetDelegationForm();

        delegationMessage("saved");

        try {

            await refresh();

        } catch (error) {

            if (token === session) {

                delegationMessage("refreshError", true);

            }

        }

    } catch (error) {

        if (token === session) {

            const key = errorKey(error);

            if (
                key === "invalidDates" ||
                key === "overlappingDelegation"
            ) {

                highlightDateErrors();

            }

            delegationMessage(key, true);

        }

    } finally {

        if (token === session) {

            button.disabled = false;

            busy = false;

            disableApprovalButtons(false);

        }

    }

};


// ========================================
// Clear feedback when values change
// ========================================

$("delegate").addEventListener("change", () => {

    clearDateErrors();

    delegationMessage("");

});


["startDate", "returnDate"].forEach(id => {

    $(id).addEventListener("input", () => {

        clearDateErrors();

        delegationMessage("");

    });

});


// ========================================
// Approve or reject requests
// ========================================

async function makeDecision(id, decision) {

    if (busy) return;

    if (!user || user.role !== "Manager") {

        return message("notAuthorized", true);

    }

    const token = session;

    busy = true;

    disableApprovalButtons(true);

    try {

        await api(

            "/api/approvals/" + id +

            "?test_date=" + encodeURIComponent(testDate),

            "POST",

            { decision: decision }

        );

        if (token !== session) return;

        message("decisionSaved");

        try {

            await refresh();

        } catch (error) {

            if (token === session) {

                message("refreshError", true);

            }

        }

    } catch (error) {

        if (token === session) {

            message(errorKey(error), true);

        }

    } finally {

        if (token === session) {

            busy = false;

            disableApprovalButtons(false);

        }

    }

}


// ========================================
// Apply test date
// ========================================

async function applyDate() {

    if (busy || !user || user.role !== "Manager") return;

    const value = $("testDate").value.trim();

    if (!validDate(value)) {

        return message("invalidTestDate", true);

    }

    const oldDate = testDate;

    const token = session;

    testDate = value;

    busy = true;

    disableApprovalButtons(true);

    try {

        await refresh();

        if (token === session) {

            message("");

        }

    } catch (error) {

        if (token === session) {

            testDate = oldDate;

            setDateValue("testDate", oldDate);

            render();

            message(errorKey(error), true);

        }

    } finally {

        if (token === session) {

            busy = false;

            disableApprovalButtons(false);

        }

    }

}


// ========================================
// Test date controls
// ========================================

$("applyDate").onclick = applyDate;


$("testDate").addEventListener("keydown", event => {

    if (event.key === "Enter") {

        event.preventDefault();

        applyDate();

    }

});


document.querySelectorAll("[data-date]").forEach(button => {

    button.onclick = () => {

        if (busy) return;

        setDateValue(

            "testDate",

            button.dataset.date

        );

        applyDate();

    };

});



initializeMessages();

initializeDatePickers();

renderLanguage();