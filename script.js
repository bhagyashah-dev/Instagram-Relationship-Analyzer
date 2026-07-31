/*=========================================
    CONFIGURATION
=========================================*/
const CONFIG = {
    AUTO_OPEN_DELAY_MS: 4000,
    EXPORT_FILENAME: "instamirror_export.html",
    INSTAGRAM_PROFILE_BASE_URL: "https://www.instagram.com/",
    OPTIONAL_UPLOADS_STORAGE_KEY: "instagramAnalyzerOptionalUploadsExpanded",
    OPTIONAL_STATS_STORAGE_KEY: "instagramAnalyzerOptionalStatsExpanded",
    SAVED_SESSIONS_STORAGE_KEY: "instaMirrorSavedSessionsExpanded",
    SESSION_DB_NAME: "instamirror-session-db",
    SESSION_DB_VERSION: 1,
    SESSION_STORE_NAME: "sessions",
    SESSION_SCHEMA_VERSION: 1,
    SESSION_LIMIT: 5,
    APP_VERSION: "1.0.0",
    RENDER_BATCH_SIZE: 300,
    END_OF_DAY_HOURS: 23,
    END_OF_DAY_MINUTES: 59,
    END_OF_DAY_SECONDS: 59,
    END_OF_DAY_MILLISECONDS: 999
};

const CATEGORY = {
    NOT_FOLLOWING_BACK: "notFollowingBack",
    MUTUALS: "mutuals",
    NOT_FOLLOWED_BY_ME: "notFollowedByMe",
    ALL_FOLLOWERS: "allFollowers",
    ALL_FOLLOWING: "allFollowing",
    PENDING_REQUESTS: "pendingRequests",
    DELETED_REQUESTS: "deletedRequests",
    RECENTLY_UNFOLLOWED: "recentlyUnfollowed"
};

const CATEGORY_DESCRIPTIONS = {
    [CATEGORY.ALL_FOLLOWERS]: "Accounts that follow you on Instagram.",
    [CATEGORY.ALL_FOLLOWING]: "Accounts that you currently follow.",
    [CATEGORY.MUTUALS]: "Accounts that you follow and who also follow you back.",
    [CATEGORY.NOT_FOLLOWING_BACK]: "Accounts that you follow but who do not follow you back.",
    [CATEGORY.NOT_FOLLOWED_BY_ME]: "Accounts that follow you but you do not follow back.",
    [CATEGORY.PENDING_REQUESTS]: "Follow requests that are still pending approval.",
    [CATEGORY.DELETED_REQUESTS]: "Follow requests that were sent recently but are no longer present in your following list.",
    [CATEGORY.RECENTLY_UNFOLLOWED]: "Accounts that you have recently unfollowed."
};

/*=========================================
    GLOBAL VARIABLES
=========================================*/
let notFollowingBack = [];
let mutuals = [];
let notFollowedByMe = [];
let allFollowers = [];
let allFollowing = [];
let pendingFollowRequests = [];
let recentFollowRequests = [];
let deletedFollowRequests = [];
let recentlyUnfollowed = [];
let activeCategory = CATEGORY.NOT_FOLLOWING_BACK;

let autoOpenInterval = null;
let autoOpenIndex = 0;
let autoOpenQueue = [];
let isAutoOpenPaused = false;
let renderBatchToken = 0;
let displayFrame = null;
let pendingServiceWorker = null;
let isRefreshingForUpdate = false;
let currentSessionKey = "";
let currentExportVersion = "";
let optionalDataAvailability = {
    pendingRequests: false,
    recentRequests: false,
    recentlyUnfollowed: false
};

/*=========================================
    INITIALIZATION
=========================================*/
const DOM = {
    followersFile: document.getElementById("followersFile"),
    followingFile: document.getElementById("followingFile"),
    pendingRequestsFile: document.getElementById("pendingRequestsFile"),
    recentRequestsFile: document.getElementById("recentRequestsFile"),
    recentlyUnfollowedFile: document.getElementById("recentlyUnfollowedFile"),
    optionalUploadToggle: document.getElementById("optionalUploadToggle"),
    optionalUploads: document.getElementById("optionalUploads"),
    optionalStatsToggle: document.getElementById("optionalStatsToggle"),
    optionalStats: document.getElementById("optionalStats"),
    savedSessionsToggle: document.getElementById("savedSessionsToggle"),
    savedSessionsPanel: document.getElementById("savedSessionsPanel"),
    controlsSection: document.getElementById("controlsSection"),
    searchBox: document.getElementById("searchBox"),
    sortSelect: document.getElementById("sortSelect"),
    fromDate: document.getElementById("fromDate"),
    toDate: document.getElementById("toDate"),
    autoButton: document.getElementById("autoBtn"),
    liveCount: document.getElementById("liveCount"),
    resultsDescription: document.getElementById("resultsDescription"),
    results: document.getElementById("results"),
    sessionSummary: document.getElementById("sessionSummary"),
    sessionLastSaved: document.getElementById("sessionLastSaved"),
    savedSessionsGrid: document.getElementById("savedSessionsGrid"),
    saveSessionBtn: document.getElementById("saveSessionBtn"),
    sessionPrompt: document.getElementById("sessionPrompt"),
    sessionPromptKicker: document.getElementById("sessionPromptKicker"),
    sessionPromptTitle: document.getElementById("sessionPromptTitle"),
    sessionPromptMeta: document.getElementById("sessionPromptMeta"),
    sessionPromptList: document.getElementById("sessionPromptList"),
    sessionPromptActions: document.getElementById("sessionPromptActions"),
    closeSessionPromptBtn: document.getElementById("closeSessionPromptBtn"),
    updateToast: document.getElementById("updateToast"),
    refreshUpdateBtn: document.getElementById("refreshUpdateBtn"),
    dismissUpdateBtn: document.getElementById("dismissUpdateBtn"),
    countNotBack: document.getElementById("countNotBack"),
    countMutuals: document.getElementById("countMutuals"),
    countDontBack: document.getElementById("countDontBack"),
    countAllFollowers: document.getElementById("countAllFollowers"),
    countAllFollowing: document.getElementById("countAllFollowing"),
    countPendingRequests: document.getElementById("countPendingRequests"),
    countDeletedRequests: document.getElementById("countDeletedRequests"),
    countRecentlyUnfollowed: document.getElementById("countRecentlyUnfollowed")
};

document.addEventListener("keydown", function (event) {
    if (isTypingInFormControl(event.target)) {
        return;
    }

    if (event.key.toLowerCase() === "a") {
        toggleAutoOpen();
    }
});

document.querySelectorAll(".file-picker input").forEach(function (input) {
    input.addEventListener("change", function () {
        updateFilePickerLabel(input);
    });
});

DOM.results.addEventListener("change", function (event) {
    if (event.target.matches("input[data-username]")) {
        toggleCheck(event.target.dataset.username);
    }
});

initializeCollapsiblePanels();
bindSessionControls();
initializeSavedSessionPrompt();
registerServiceWorker();

/*=========================================
    COLLAPSIBLE PANELS
=========================================*/
function initializeCollapsiblePanels() {
    setCollapsibleState({
        panel: DOM.optionalUploads,
        button: DOM.optionalUploadToggle,
        expanded: getSessionBoolean(CONFIG.OPTIONAL_UPLOADS_STORAGE_KEY),
        showLabel: "Show Optional Instagram Files",
        hideLabel: "Hide Optional Instagram Files"
    });

    setCollapsibleState({
        panel: DOM.optionalStats,
        button: DOM.optionalStatsToggle,
        expanded: getSessionBoolean(CONFIG.OPTIONAL_STATS_STORAGE_KEY),
        showLabel: "Show Optional Statistics",
        hideLabel: "Hide Optional Statistics"
    });

    setCollapsibleState({
        panel: DOM.savedSessionsPanel,
        button: DOM.savedSessionsToggle,
        expanded: getLocalBoolean(CONFIG.SAVED_SESSIONS_STORAGE_KEY),
        showLabel: "Show Saved Sessions",
        hideLabel: "Hide Saved Sessions"
    });
}

function toggleOptionalUploads() {
    const expanded = !isPanelExpanded(DOM.optionalUploads);

    setCollapsibleState({
        panel: DOM.optionalUploads,
        button: DOM.optionalUploadToggle,
        expanded: expanded,
        showLabel: "Show Optional Instagram Files",
        hideLabel: "Hide Optional Instagram Files"
    });
    setSessionBoolean(CONFIG.OPTIONAL_UPLOADS_STORAGE_KEY, expanded);
}

function toggleOptionalStats() {
    const expanded = !isPanelExpanded(DOM.optionalStats);

    setCollapsibleState({
        panel: DOM.optionalStats,
        button: DOM.optionalStatsToggle,
        expanded: expanded,
        showLabel: "Show Optional Statistics",
        hideLabel: "Hide Optional Statistics"
    });
    setSessionBoolean(CONFIG.OPTIONAL_STATS_STORAGE_KEY, expanded);
}

function toggleSavedSessions() {
    const expanded = !isPanelExpanded(DOM.savedSessionsPanel);

    setCollapsibleState({
        panel: DOM.savedSessionsPanel,
        button: DOM.savedSessionsToggle,
        expanded: expanded,
        showLabel: "Show Saved Sessions",
        hideLabel: "Hide Saved Sessions"
    });
    setLocalBoolean(CONFIG.SAVED_SESSIONS_STORAGE_KEY, expanded);
}

function setCollapsibleState(options) {
    if (!options.panel || !options.button) {
        return;
    }

    const label = options.button.querySelector(".toggle-label");

    options.panel.classList.toggle("is-expanded", options.expanded);
    options.button.setAttribute("aria-expanded", String(options.expanded));

    if (label) {
        label.textContent = options.expanded ? options.hideLabel : options.showLabel;
    }
}

function isPanelExpanded(panel) {
    return Boolean(panel && panel.classList.contains("is-expanded"));
}

function getSessionBoolean(key) {
    try {
        return sessionStorage.getItem(key) === "true";
    } catch (error) {
        return false;
    }
}

function setSessionBoolean(key, value) {
    try {
        sessionStorage.setItem(key, String(value));
    } catch (error) {
        return;
    }
}

function getLocalBoolean(key) {
    try {
        return localStorage.getItem(key) === "true";
    } catch (error) {
        return false;
    }
}

function setLocalBoolean(key, value) {
    try {
        localStorage.setItem(key, String(value));
    } catch (error) {
        return;
    }
}

/*=========================================
    SAVED SESSIONS
=========================================*/
function bindSessionControls() {
    if (DOM.saveSessionBtn) {
        DOM.saveSessionBtn.addEventListener("click", saveNewSessionFromControl);
    }

    if (DOM.savedSessionsToggle) {
        DOM.savedSessionsToggle.addEventListener("click", toggleSavedSessions);
    }

    if (DOM.savedSessionsGrid) {
        DOM.savedSessionsGrid.addEventListener("click", handleSessionManagerClick);
    }

    if (DOM.closeSessionPromptBtn) {
        DOM.closeSessionPromptBtn.addEventListener("click", hideSessionPrompt);
    }

    if (DOM.refreshUpdateBtn) {
        DOM.refreshUpdateBtn.addEventListener("click", refreshToLatestVersion);
    }

    if (DOM.dismissUpdateBtn) {
        DOM.dismissUpdateBtn.addEventListener("click", hideUpdateToast);
    }
}

async function initializeSavedSessionPrompt() {
    const sessions = await getAllSavedSessionsSafely();

    renderSavedSessionsManager(sessions);

    if (sessions.length > 0 && DOM.sessionPrompt && !hasAnyAnalysisData()) {
        showStartupSessionsDialog(sessions);
    }
}

async function saveNewSessionFromControl() {
    if (!hasAnyAnalysisData()) {
        alert("Upload and compare your Instagram export before saving a session.");
        return;
    }

    const sessions = await getAllSavedSessionsSafely();
    const defaultName = createDefaultSessionName();
    const enteredName = window.prompt("Name this saved session:", defaultName);

    if (enteredName === null) {
        return;
    }

    const sessionName = enteredName.trim() || defaultName;
    let replacedOldest = false;

    if (sessions.length >= CONFIG.SESSION_LIMIT) {
        const oldestSession = getOldestSession(sessions);
        const shouldReplace = await confirmOldestSessionReplacement(oldestSession);

        if (!shouldReplace) {
            return;
        }

        await deleteSavedSession(oldestSession.key);
        replacedOldest = true;
    }

    try {
        const session = buildSavedSession({ name: sessionName });

        await putSavedSession(session);
        currentSessionKey = session.key;
        await refreshSavedSessionsManager();
        alert(replacedOldest
            ? "New session saved successfully. The oldest session was replaced."
            : "New session saved successfully.");
    } catch (error) {
        alert("Unable to save this session. Your browser may have blocked IndexedDB or run out of space.");
    }
}

async function handleSessionManagerClick(event) {
    const button = event.target.closest("[data-session-action]");

    if (!button) {
        return;
    }

    const action = button.dataset.sessionAction;
    const key = button.dataset.sessionKey;

    if (!key) {
        return;
    }

    if (action === "load") {
        await loadSavedSession(key, { showAlert: true });
    } else if (action === "rename") {
        await renameSavedSession(key);
    } else if (action === "replace") {
        await replaceSavedSession(key);
    } else if (action === "delete") {
        await confirmAndDeleteSavedSession(key);
    }
}

async function loadSavedSession(key, options = {}) {
    const session = await getSavedSession(key);

    if (!session) {
        alert("Saved session not found.");
        await refreshSavedSessionsManager();
        return;
    }

    session.lastOpenedAt = new Date().toISOString();
    await putSavedSession(session);
    restoreSession(session);
    hideSessionPrompt();
    await refreshSavedSessionsManager();

    if (options.showAlert) {
        alert("Saved session loaded.");
    }
}

async function renameSavedSession(key) {
    const session = await getSavedSession(key);

    if (!session) {
        alert("Saved session not found.");
        await refreshSavedSessionsManager();
        return;
    }

    const enteredName = window.prompt("Rename this saved session:", session.name);

    if (enteredName === null) {
        return;
    }

    const nextName = enteredName.trim();

    if (!nextName) {
        alert("Session name cannot be empty.");
        return;
    }

    session.name = nextName;
    session.updatedAt = new Date().toISOString();
    await putSavedSession(session);
    await refreshSavedSessionsManager();
}

async function replaceSavedSession(key) {
    if (!hasAnyAnalysisData()) {
        alert("Upload and compare your Instagram export before replacing a saved session.");
        return;
    }

    const existingSession = await getSavedSession(key);

    if (!existingSession) {
        alert("Saved session not found.");
        await refreshSavedSessionsManager();
        return;
    }

    const confirmed = await confirmSessionAction({
        kicker: "Replace Session",
        title: `Replace ${existingSession.name}?`,
        meta: "This overwrites only the selected saved session.",
        bodyHtml: "<p class=\"session-meta\">Your current InstaMirror analysis will replace this saved data.</p>",
        primaryText: "Replace",
        danger: true
    });

    if (!confirmed) {
        return;
    }

    const replacement = buildSavedSession({
        key: existingSession.key,
        name: existingSession.name,
        createdAt: existingSession.createdAt
    });

    await putSavedSession(replacement);
    currentSessionKey = replacement.key;
    await refreshSavedSessionsManager();
    alert("Session replaced successfully.");
}

async function confirmAndDeleteSavedSession(key) {
    const session = await getSavedSession(key);

    if (!session) {
        alert("Saved session not found.");
        await refreshSavedSessionsManager();
        return;
    }

    const confirmed = await confirmSessionAction({
        kicker: "Delete Session",
        title: "Delete Session?",
        meta: "This action cannot be undone.",
        bodyHtml: `<p class="session-meta">${escapeHTML(session.name)}</p>`,
        primaryText: "Delete",
        danger: true
    });

    if (!confirmed) {
        return;
    }

    await deleteSavedSession(key);

    if (currentSessionKey === key) {
        currentSessionKey = "";
        updateSessionStatus(null);
    }

    await refreshSavedSessionsManager();
}

async function startNewSession() {
    resetAnalysisState();
    hideSessionPrompt();
}

function buildSavedSession(options = {}) {
    const now = new Date().toISOString();
    const sessionKey = options.key || createSessionKey();

    return {
        key: sessionKey,
        schemaVersion: CONFIG.SESSION_SCHEMA_VERSION,
        name: options.name || createDefaultSessionName(),
        createdAt: options.createdAt || now,
        savedAt: now,
        updatedAt: now,
        lastOpenedAt: options.lastOpenedAt || now,
        followersCount: allFollowers.length,
        followingCount: allFollowing.length,
        instagramExportVersion: currentExportVersion || "Unknown",
        appVersion: CONFIG.APP_VERSION,
        counts: getSessionCounts(),
        activeCategory: activeCategory,
        optionalDataAvailability: { ...optionalDataAvailability },
        uiState: getCurrentUIState(),
        lists: {
            allFollowers: serializeAccounts(allFollowers),
            allFollowing: serializeAccounts(allFollowing),
            mutuals: serializeAccounts(mutuals),
            notFollowingBack: serializeAccounts(notFollowingBack),
            notFollowedByMe: serializeAccounts(notFollowedByMe),
            pendingFollowRequests: serializeAccounts(pendingFollowRequests),
            recentFollowRequests: serializeAccounts(recentFollowRequests),
            deletedFollowRequests: serializeAccounts(deletedFollowRequests),
            recentlyUnfollowed: serializeAccounts(recentlyUnfollowed)
        }
    };
}

function restoreSession(session) {
    const normalizedSession = normalizeSessionRecord(session);
    const lists = session.lists || {};

    allFollowers = restoreAccounts(lists.allFollowers);
    allFollowing = restoreAccounts(lists.allFollowing);
    pendingFollowRequests = restoreAccounts(lists.pendingFollowRequests);
    recentFollowRequests = restoreAccounts(lists.recentFollowRequests);
    recentlyUnfollowed = restoreAccounts(lists.recentlyUnfollowed);
    mutuals = restoreDerivedAccounts(lists.mutuals, allFollowing);
    notFollowingBack = restoreDerivedAccounts(lists.notFollowingBack, allFollowing);
    notFollowedByMe = restoreDerivedAccounts(lists.notFollowedByMe, allFollowers);
    deletedFollowRequests = restoreDerivedAccounts(lists.deletedFollowRequests, recentFollowRequests);

    optionalDataAvailability = normalizeOptionalAvailability(session.optionalDataAvailability);
    currentSessionKey = normalizedSession.key;
    currentExportVersion = normalizedSession.instagramExportVersion === "Unknown" ? "" : normalizedSession.instagramExportVersion;
    activeCategory = isKnownCategory(session.activeCategory) ? session.activeCategory : CATEGORY.NOT_FOLLOWING_BACK;

    restoreUIState(session.uiState);
    DOM.controlsSection.classList.remove("is-hidden");
    updateActiveTab();
    updateCounts();
    updateSessionStatus(normalizedSession);
    displayResults();
}

function getSessionCounts() {
    return {
        allFollowers: allFollowers.length,
        allFollowing: allFollowing.length,
        mutuals: mutuals.length,
        notFollowingBack: notFollowingBack.length,
        notFollowedByMe: notFollowedByMe.length,
        pendingRequests: pendingFollowRequests.length,
        deletedRequests: deletedFollowRequests.length,
        recentlyUnfollowed: recentlyUnfollowed.length
    };
}

function getCurrentUIState() {
    const checkedFilter = document.querySelector('input[name="checkFilter"]:checked');

    return {
        activeCategory: activeCategory,
        searchTerm: DOM.searchBox.value,
        sortOrder: DOM.sortSelect.value,
        checkFilter: checkedFilter ? checkedFilter.value : "all",
        fromDate: DOM.fromDate.value,
        toDate: DOM.toDate.value,
        optionalUploadsExpanded: isPanelExpanded(DOM.optionalUploads),
        optionalStatsExpanded: isPanelExpanded(DOM.optionalStats)
    };
}

function restoreUIState(uiState = {}) {
    DOM.searchBox.value = uiState.searchTerm || "";
    DOM.sortSelect.value = uiState.sortOrder || "newest";
    DOM.fromDate.value = uiState.fromDate || "";
    DOM.toDate.value = uiState.toDate || "";

    const filterValue = uiState.checkFilter || "all";
    const filterInput = document.querySelector(`input[name="checkFilter"][value="${filterValue}"]`);

    if (filterInput) {
        filterInput.checked = true;
    }

    if (isKnownCategory(uiState.activeCategory)) {
        activeCategory = uiState.activeCategory;
    }

    setCollapsibleState({
        panel: DOM.optionalUploads,
        button: DOM.optionalUploadToggle,
        expanded: Boolean(uiState.optionalUploadsExpanded),
        showLabel: "Show Optional Instagram Files",
        hideLabel: "Hide Optional Instagram Files"
    });

    setCollapsibleState({
        panel: DOM.optionalStats,
        button: DOM.optionalStatsToggle,
        expanded: Boolean(uiState.optionalStatsExpanded || isOptionalCategory(activeCategory)),
        showLabel: "Show Optional Statistics",
        hideLabel: "Hide Optional Statistics"
    });
}

function serializeAccounts(accounts) {
    return accounts.map(function (account) {
        return {
            user: account.user,
            normalizedUser: getNormalizedUser(account),
            name: account.name || "",
            link: account.link || createInstagramProfileLink(account.user),
            date: serializeDate(account.date),
            checked: Boolean(account.checked)
        };
    });
}

function restoreAccounts(accounts) {
    if (!Array.isArray(accounts)) {
        return [];
    }

    return accounts.map(function (account) {
        return {
            user: account.user || "",
            normalizedUser: account.normalizedUser || normalizeUsername(account.user),
            name: account.name || "",
            link: account.link || createInstagramProfileLink(account.user || ""),
            date: restoreDate(account.date),
            checked: Boolean(account.checked)
        };
    }).filter(function (account) {
        return Boolean(account.user);
    });
}

function restoreDerivedAccounts(accounts, sourceAccounts) {
    const sourceMap = createUserMap(sourceAccounts);

    return restoreAccounts(accounts).map(function (account) {
        const sourceAccount = sourceMap.get(getNormalizedUser(account));

        if (!sourceAccount) {
            return account;
        }

        sourceAccount.checked = account.checked;
        return sourceAccount;
    });
}

function serializeDate(date) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
        return "";
    }

    return date.toISOString();
}

function restoreDate(date) {
    if (!date) {
        return null;
    }

    const restoredDate = date instanceof Date ? date : new Date(date);

    return Number.isNaN(restoredDate.getTime()) ? null : restoredDate;
}

function normalizeOptionalAvailability(availability = {}) {
    return {
        pendingRequests: Boolean(availability.pendingRequests || pendingFollowRequests.length),
        recentRequests: Boolean(availability.recentRequests || recentFollowRequests.length),
        recentlyUnfollowed: Boolean(availability.recentlyUnfollowed || recentlyUnfollowed.length)
    };
}

function hasAnyAnalysisData() {
    return allFollowers.length > 0 || allFollowing.length > 0 || pendingFollowRequests.length > 0 || recentlyUnfollowed.length > 0;
}

function resetFiltersToDefaults() {
    DOM.searchBox.value = "";
    DOM.sortSelect.value = "newest";
    DOM.fromDate.value = "";
    DOM.toDate.value = "";

    const allFilter = document.querySelector('input[name="checkFilter"][value="all"]');

    if (allFilter) {
        allFilter.checked = true;
    }
}

function resetAnalysisState() {
    notFollowingBack = [];
    mutuals = [];
    notFollowedByMe = [];
    allFollowers = [];
    allFollowing = [];
    pendingFollowRequests = [];
    recentFollowRequests = [];
    deletedFollowRequests = [];
    recentlyUnfollowed = [];
    activeCategory = CATEGORY.NOT_FOLLOWING_BACK;
    currentSessionKey = "";
    currentExportVersion = "";
    optionalDataAvailability = normalizeOptionalAvailability();

    resetFiltersToDefaults();
    resetFileInputs();
    updateActiveTab();
    updateCounts();
    DOM.controlsSection.classList.add("is-hidden");
    DOM.liveCount.innerText = "";
    DOM.results.innerHTML = "";
    updateResultsDescription();
    refreshSavedSessionsManager();
}

function resetFileInputs() {
    const defaultLabels = new Map([
        [DOM.followersFile, "Choose followers.html"],
        [DOM.followingFile, "Choose following.html"],
        [DOM.pendingRequestsFile, "Choose pending_follow_requests.html"],
        [DOM.recentRequestsFile, "Choose recent_follow_requests.html"],
        [DOM.recentlyUnfollowedFile, "Choose recently_unfollowed_profiles.html"]
    ]);

    defaultLabels.forEach(function (labelText, input) {
        if (!input) {
            return;
        }

        input.value = "";

        const label = input.closest(".file-picker");
        const text = label ? label.querySelector("span") : null;

        if (text) {
            text.textContent = labelText;
        }
    });
}

function updateActiveTab() {
    document.querySelectorAll(".tab").forEach(function (tab) {
        tab.classList.toggle("activeTab", tab.dataset.category === activeCategory);
    });

    if (isOptionalCategory(activeCategory)) {
        setCollapsibleState({
            panel: DOM.optionalStats,
            button: DOM.optionalStatsToggle,
            expanded: true,
            showLabel: "Show Optional Statistics",
            hideLabel: "Hide Optional Statistics"
        });
        setSessionBoolean(CONFIG.OPTIONAL_STATS_STORAGE_KEY, true);
    }
}

function isOptionalCategory(category) {
    return category === CATEGORY.PENDING_REQUESTS ||
        category === CATEGORY.DELETED_REQUESTS ||
        category === CATEGORY.RECENTLY_UNFOLLOWED;
}

function isKnownCategory(category) {
    return Object.keys(CATEGORY_DESCRIPTIONS).includes(category);
}

function hideSessionPrompt() {
    if (DOM.sessionPrompt) {
        DOM.sessionPrompt.classList.add("is-hidden");
    }
}

function updateSessionStatus(session) {
    if (!DOM.sessionLastSaved) {
        return;
    }

    DOM.sessionLastSaved.innerText = session && session.savedAt
        ? `Current: ${session.name} | Last Saved: ${formatSavedAt(session.savedAt)}`
        : "No saved sessions loaded";
}

function formatSavedAt(value) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Unknown";
    }

    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    const time = date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

    if (isToday) {
        return `Today, ${time}`;
    }

    return `${date.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" })}, ${time}`;
}

async function getAllSavedSessionsSafely() {
    try {
        return await getAllSavedSessions();
    } catch (error) {
        updateSessionStatus(null);
        return [];
    }
}

async function refreshSavedSessionsManager() {
    const sessions = await getAllSavedSessionsSafely();

    renderSavedSessionsManager(sessions);
}

function renderSavedSessionsManager(sessions = []) {
    if (!DOM.savedSessionsGrid) {
        return;
    }

    const normalizedSessions = sortSessionsBySavedAt(sessions.map(normalizeSessionRecord)).slice(0, CONFIG.SESSION_LIMIT);
    const emptySlotCount = Math.max(0, CONFIG.SESSION_LIMIT - normalizedSessions.length);
    let html = normalizedSessions.map(renderSavedSessionCard).join("");

    updateSavedSessionsSummary(normalizedSessions.length);

    for (let index = 0; index < emptySlotCount; index++) {
        html += renderEmptySessionSlot(index + normalizedSessions.length + 1);
    }

    DOM.savedSessionsGrid.innerHTML = html;

    if (normalizedSessions.length > 0 && !currentSessionKey) {
        DOM.sessionLastSaved.innerText = `${normalizedSessions.length} saved session${normalizedSessions.length === 1 ? "" : "s"} available`;
    } else if (normalizedSessions.length === 0) {
        DOM.sessionLastSaved.innerText = "No saved sessions yet";
    }
}

function updateSavedSessionsSummary(savedCount) {
    if (DOM.sessionSummary) {
        DOM.sessionSummary.innerText = `${savedCount} of ${CONFIG.SESSION_LIMIT} sessions saved`;
    }
}

function renderSavedSessionCard(session) {
    return `
        <article class="saved-session-card ${session.key === currentSessionKey ? "is-active" : ""}">
            <div>
                <h4><span aria-hidden="true">&#128193;</span>${escapeHTML(session.name)}</h4>
                <dl class="session-stats">
                    <div><dt>Followers</dt><dd>${session.followersCount}</dd></div>
                    <div><dt>Following</dt><dd>${session.followingCount}</dd></div>
                </dl>
                <p class="session-date"><strong>Created:</strong><span>${formatDateStack(session.createdAt)}</span></p>
                <p class="session-date"><strong>Saved:</strong><span>${formatDateStack(session.savedAt)}</span></p>
                <p class="session-date"><strong>Last Opened:</strong><span>${formatDateStack(session.lastOpenedAt)}</span></p>
            </div>
            <div class="session-card-actions">
                <button type="button" class="button button-primary" data-session-action="load" data-session-key="${escapeAttribute(session.key)}">Load</button>
                <button type="button" class="button button-light" data-session-action="rename" data-session-key="${escapeAttribute(session.key)}">Rename</button>
                <button type="button" class="button button-secondary" data-session-action="replace" data-session-key="${escapeAttribute(session.key)}">Replace</button>
                <button type="button" class="button button-danger" data-session-action="delete" data-session-key="${escapeAttribute(session.key)}">Delete</button>
            </div>
        </article>`;
}

function renderEmptySessionSlot(slotNumber) {
    return `
        <article class="saved-session-card empty-session-slot">
            <div>
                <h4>Empty Slot</h4>
                <p class="session-meta">Slot ${slotNumber} of ${CONFIG.SESSION_LIMIT}</p>
            </div>
        </article>`;
}

function showStartupSessionsDialog(sessions) {
    const normalizedSessions = sortSessionsBySavedAt(sessions.map(normalizeSessionRecord));

    DOM.sessionPromptKicker.innerText = "Saved Sessions Found";
    DOM.sessionPromptTitle.innerText = "Choose a session to continue.";
    DOM.sessionPromptMeta.innerText = "All saved sessions stay locally on this device.";
    DOM.sessionPromptList.innerHTML = normalizedSessions.map(function (session) {
        return `
            <button type="button" class="session-select-button" data-session-key="${escapeAttribute(session.key)}">
                <strong>${escapeHTML(session.name)}</strong>
                <span>${session.followersCount} followers | ${session.followingCount} following | Saved ${formatSavedAt(session.savedAt)}</span>
            </button>`;
    }).join("");
    DOM.sessionPromptActions.innerHTML = '<button type="button" id="startNewSessionBtn" class="button button-light">Start New Analysis</button>';

    DOM.sessionPromptList.querySelectorAll("[data-session-key]").forEach(function (button) {
        button.addEventListener("click", function () {
            loadSavedSession(button.dataset.sessionKey);
        });
    });

    const startNewButton = document.getElementById("startNewSessionBtn");

    if (startNewButton) {
        startNewButton.addEventListener("click", startNewSession);
    }

    DOM.sessionPrompt.classList.remove("is-hidden");
}

function confirmOldestSessionReplacement(oldestSession) {
    const savedDate = formatDateStack(oldestSession.savedAt).replace("<br>", " ");

    return confirmSessionAction({
        kicker: "Maximum Saved Sessions Reached",
        title: "You can keep up to 5 saved sessions.",
        meta: "Saving a new session will remove the oldest one.",
        bodyHtml: `
            <div class="oldest-session-box">
                <strong>Oldest Session</strong>
                <span>${escapeHTML(oldestSession.name)}</span>
                <small>Saved: ${escapeHTML(savedDate)}</small>
            </div>`,
        primaryText: "Replace Oldest Session",
        danger: true
    });
}

function confirmSessionAction(options) {
    return new Promise(function (resolve) {
        DOM.sessionPromptKicker.innerText = options.kicker;
        DOM.sessionPromptTitle.innerText = options.title;
        DOM.sessionPromptMeta.innerText = options.meta || "";
        DOM.sessionPromptList.innerHTML = options.bodyHtml || "";
        DOM.sessionPromptActions.innerHTML = `
            <button type="button" class="button button-light" data-modal-result="cancel">Cancel</button>
            <button type="button" class="button ${options.danger ? "button-danger" : "button-primary"}" data-modal-result="confirm">${escapeHTML(options.primaryText || "Continue")}</button>`;

        const cleanup = function (result) {
            DOM.sessionPromptActions.querySelectorAll("[data-modal-result]").forEach(function (button) {
                button.removeEventListener("click", handleAction);
            });
            DOM.closeSessionPromptBtn.removeEventListener("click", handleCancel);
            hideSessionPrompt();
            resolve(result);
        };

        const handleAction = function (event) {
            cleanup(event.currentTarget.dataset.modalResult === "confirm");
        };

        const handleCancel = function () {
            cleanup(false);
        };

        DOM.sessionPromptActions.querySelectorAll("[data-modal-result]").forEach(function (button) {
            button.addEventListener("click", handleAction);
        });
        DOM.closeSessionPromptBtn.addEventListener("click", handleCancel);
        DOM.sessionPrompt.classList.remove("is-hidden");
    });
}

function normalizeSessionRecord(session) {
    const savedAt = session.savedAt || new Date().toISOString();
    const key = session.key || createSessionKey();
    const counts = session.counts || {};

    return {
        ...session,
        key: key,
        name: session.name || "Instagram Export",
        createdAt: session.createdAt || savedAt,
        savedAt: savedAt,
        updatedAt: session.updatedAt || savedAt,
        lastOpenedAt: session.lastOpenedAt || savedAt,
        followersCount: Number(session.followersCount ?? counts.allFollowers ?? getListCount(session, "allFollowers")),
        followingCount: Number(session.followingCount ?? counts.allFollowing ?? getListCount(session, "allFollowing")),
        instagramExportVersion: session.instagramExportVersion || "Unknown",
        appVersion: session.appVersion || CONFIG.APP_VERSION
    };
}

function getListCount(session, listName) {
    return session.lists && Array.isArray(session.lists[listName]) ? session.lists[listName].length : 0;
}

function sortSessionsBySavedAt(sessions) {
    return [...sessions].sort(function (firstSession, secondSession) {
        return new Date(secondSession.savedAt).getTime() - new Date(firstSession.savedAt).getTime();
    });
}

function getOldestSession(sessions) {
    return [...sessions].sort(function (firstSession, secondSession) {
        return new Date(firstSession.savedAt).getTime() - new Date(secondSession.savedAt).getTime();
    })[0];
}

function createSessionKey() {
    if (window.crypto && window.crypto.randomUUID) {
        return window.crypto.randomUUID();
    }

    return `session-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function createDefaultSessionName() {
    const date = new Date();

    return `${date.toLocaleString([], { month: "long" })} Export`;
}

function formatDateStack(value) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Unknown";
    }

    const now = new Date();
    const dateLabel = date.toDateString() === now.toDateString()
        ? "Today"
        : date.toLocaleDateString([], { day: "2-digit", month: "short", year: "numeric" });

    return `${dateLabel}<br>${date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`;
}

function openSessionDatabase() {
    return new Promise(function (resolve, reject) {
        if (!("indexedDB" in window)) {
            reject(new Error("IndexedDB is not available."));
            return;
        }

        const request = indexedDB.open(CONFIG.SESSION_DB_NAME, CONFIG.SESSION_DB_VERSION);

        request.onupgradeneeded = function () {
            const database = request.result;

            if (!database.objectStoreNames.contains(CONFIG.SESSION_STORE_NAME)) {
                database.createObjectStore(CONFIG.SESSION_STORE_NAME, { keyPath: "key" });
            }
        };

        request.onsuccess = function () {
            resolve(request.result);
        };

        request.onerror = function () {
            reject(request.error);
        };
    });
}

function getAllSavedSessions() {
    return new Promise(function (resolve, reject) {
        openSessionDatabase().then(function (database) {
            const transaction = database.transaction(CONFIG.SESSION_STORE_NAME, "readonly");
            const store = transaction.objectStore(CONFIG.SESSION_STORE_NAME);
            const request = store.getAll();

            request.onsuccess = function () {
                resolve(sortSessionsBySavedAt((request.result || []).map(normalizeSessionRecord)));
            };

            request.onerror = function () {
                reject(request.error);
            };

            transaction.oncomplete = function () {
                database.close();
            };
        }).catch(reject);
    });
}

function getSavedSession(key) {
    return new Promise(function (resolve, reject) {
        openSessionDatabase().then(function (database) {
            const transaction = database.transaction(CONFIG.SESSION_STORE_NAME, "readonly");
            const store = transaction.objectStore(CONFIG.SESSION_STORE_NAME);
            const request = store.get(key);

            request.onsuccess = function () {
                resolve(request.result ? normalizeSessionRecord(request.result) : null);
            };

            request.onerror = function () {
                reject(request.error);
            };

            transaction.oncomplete = function () {
                database.close();
            };
        }).catch(reject);
    });
}

function putSavedSession(session) {
    return new Promise(function (resolve, reject) {
        openSessionDatabase().then(function (database) {
            const transaction = database.transaction(CONFIG.SESSION_STORE_NAME, "readwrite");
            const store = transaction.objectStore(CONFIG.SESSION_STORE_NAME);

            store.put(session);

            transaction.oncomplete = function () {
                database.close();
                resolve();
            };

            transaction.onerror = function () {
                database.close();
                reject(transaction.error);
            };
        }).catch(reject);
    });
}

function deleteSavedSession(key) {
    return new Promise(function (resolve, reject) {
        openSessionDatabase().then(function (database) {
            const transaction = database.transaction(CONFIG.SESSION_STORE_NAME, "readwrite");
            const store = transaction.objectStore(CONFIG.SESSION_STORE_NAME);

            store.delete(key);

            transaction.oncomplete = function () {
                database.close();
                resolve();
            };

            transaction.onerror = function () {
                database.close();
                reject(transaction.error);
            };
        }).catch(reject);
    });
}

/*=========================================
    PROGRESSIVE WEB APP
=========================================*/
function registerServiceWorker() {
    if (!("serviceWorker" in navigator) || !window.isSecureContext) {
        return;
    }

    window.addEventListener("load", function () {
        navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(function (registration) {
            handleServiceWorkerRegistration(registration);
            registration.update().catch(function () {
                return;
            });
        }).catch(function () {
            return;
        });
    });

    navigator.serviceWorker.addEventListener("controllerchange", function () {
        if (isRefreshingForUpdate) {
            window.location.reload();
        }
    });
}

function handleServiceWorkerRegistration(registration) {
    if (registration.waiting && navigator.serviceWorker.controller) {
        showUpdateToast(registration.waiting);
    }

    registration.addEventListener("updatefound", function () {
        const installingWorker = registration.installing;

        if (!installingWorker) {
            return;
        }

        installingWorker.addEventListener("statechange", function () {
            if (installingWorker.state === "installed" && navigator.serviceWorker.controller) {
                showUpdateToast(installingWorker);
            }
        });
    });
}

function showUpdateToast(worker) {
    pendingServiceWorker = worker;

    if (DOM.updateToast) {
        DOM.updateToast.classList.remove("is-hidden");
    }
}

function hideUpdateToast() {
    if (DOM.updateToast) {
        DOM.updateToast.classList.add("is-hidden");
    }
}

function refreshToLatestVersion() {
    if (!pendingServiceWorker) {
        window.location.reload();
        return;
    }

    isRefreshingForUpdate = true;
    pendingServiceWorker.postMessage({ type: "SKIP_WAITING" });
}

function isTypingInFormControl(element) {
    return Boolean(element && element.closest("input, textarea, select"));
}

/*=========================================
    FILE HANDLING
=========================================*/
function readFile(file) {
    return new Promise(function (resolve, reject) {
        const reader = new FileReader();

        reader.onload = function (event) {
            resolve(event.target.result);
        };

        reader.onerror = function () {
            reject(reader.error);
        };

        reader.readAsText(file);
    });
}

async function readOptionalFile(fileInput) {
    if (!hasSelectedFile(fileInput)) {
        return "";
    }

    return readFile(fileInput.files[0]);
}

function hasSelectedFile(fileInput) {
    return Boolean(fileInput && fileInput.files && fileInput.files.length > 0);
}

function validateRequiredFiles(requiredFiles) {
    for (const requiredFile of requiredFiles) {
        if (!hasSelectedFile(requiredFile.input)) {
            alert(`Please upload ${requiredFile.fileName}`);
            return false;
        }
    }

    return true;
}

function updateFilePickerLabel(input) {
    const label = input.closest(".file-picker");
    const text = label ? label.querySelector("span") : null;

    if (text && hasSelectedFile(input)) {
        text.textContent = input.files[0].name;
    }
}

/*=========================================
    DATA EXTRACTION
=========================================*/
function extractFollowers(html) {
    return extractInstagramUsers(html);
}

function extractFollowing(html) {
    return extractInstagramUsers(html);
}

function extractRequestUsers(html) {
    return extractInstagramUsers(html);
}

function extractInstagramUsers(html) {
    if (!html) {
        return [];
    }

    const container = document.createElement("div");
    const usersByName = new Map();

    container.innerHTML = html;

    getAccountBlocks(container).forEach(function (block) {
        const userAccount = parseAccountBlock(block);

        if (userAccount && !usersByName.has(normalizeUsername(userAccount.user))) {
            usersByName.set(normalizeUsername(userAccount.user), userAccount);
        }
    });

    return Array.from(usersByName.values());
}

function getAccountBlocks(container) {
    const directMainBlocks = Array.from(container.querySelectorAll("main > div.pam"));

    if (directMainBlocks.length > 0) {
        return directMainBlocks;
    }

    return Array.from(container.querySelectorAll("div.pam"));
}

function parseAccountBlock(block) {
    const fields = extractTableFields(block);
    const username = fields.Username || getLegacyUsername(block);
    const normalizedUsername = normalizeUsername(username);

    if (!username) {
        return null;
    }

    return {
        user: username,
        normalizedUser: normalizedUsername,
        name: fields.Name || "",
        link: getAccountLink(block, username),
        date: getAccountDate(block),
        checked: false
    };
}

function extractTableFields(block) {
    const fields = {};

    block.querySelectorAll("tr").forEach(function (row) {
        const cells = row.querySelectorAll("td");

        if (cells.length >= 2) {
            fields[cells[0].textContent.trim()] = cells[1].textContent.trim();
        }
    });

    return fields;
}

function getLegacyUsername(block) {
    const heading = block.querySelector("h2");

    if (heading && heading.textContent.trim()) {
        return heading.textContent.trim();
    }

    const link = block.querySelector("a");

    if (!link) {
        return "";
    }

    const linkText = link.textContent.trim();

    if (linkText && !linkText.startsWith("http")) {
        return linkText;
    }

    return getUsernameFromInstagramUrl(link.href);
}

function getAccountLink(block, username) {
    const instagramLink = block.querySelector('a[href*="instagram.com"]');

    if (instagramLink && instagramLink.href) {
        return normalizeInstagramProfileLink(instagramLink.href, username);
    }

    return createInstagramProfileLink(username);
}

function getUsernameFromInstagramUrl(url) {
    const match = url.match(/instagram\.com\/(?:_u\/)?([^/?#]+)/i);

    return match ? decodeURIComponent(match[1]) : "";
}

function normalizeInstagramProfileLink(url, username) {
    const usernameFromUrl = getUsernameFromInstagramUrl(url);

    return createInstagramProfileLink(usernameFromUrl || username);
}

function createInstagramProfileLink(username) {
    return `${CONFIG.INSTAGRAM_PROFILE_BASE_URL}${encodeURIComponent(username)}`;
}

function getAccountDate(block) {
    const textNodes = getTextNodes(block);
    let dateText = "";

    for (let index = textNodes.length - 1; index >= 0; index--) {
        if (isValidDateText(textNodes[index])) {
            dateText = textNodes[index];
            break;
        }
    }

    return dateText ? new Date(dateText) : null;
}

function getTextNodes(element) {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    let node = walker.nextNode();

    while (node) {
        const text = node.textContent.trim();

        if (text) {
            textNodes.push(text);
        }

        node = walker.nextNode();
    }

    return textNodes;
}

function isValidDateText(text) {
    return !Number.isNaN(new Date(text).getTime());
}

/*=========================================
    DATA PROCESSING
=========================================*/
async function compare() {
    if (!validateRequiredFiles([
        { input: DOM.followersFile, fileName: "followers.html" },
        { input: DOM.followingFile, fileName: "following.html" }
    ])) {
        return;
    }

    const [
        followersHtml,
        followingHtml,
        pendingRequestsHtml,
        recentRequestsHtml,
        recentlyUnfollowedHtml
    ] = await Promise.all([
        readFile(DOM.followersFile.files[0]),
        readFile(DOM.followingFile.files[0]),
        readOptionalFile(DOM.pendingRequestsFile),
        readOptionalFile(DOM.recentRequestsFile),
        readOptionalFile(DOM.recentlyUnfollowedFile)
    ]);

    allFollowers = extractFollowers(followersHtml);
    allFollowing = extractFollowing(followingHtml);
    pendingFollowRequests = extractRequestUsers(pendingRequestsHtml);
    recentFollowRequests = extractRequestUsers(recentRequestsHtml);
    recentlyUnfollowed = extractRequestUsers(recentlyUnfollowedHtml);
    currentSessionKey = "";
    currentExportVersion = detectInstagramExportVersion([
        followersHtml,
        followingHtml,
        pendingRequestsHtml,
        recentRequestsHtml,
        recentlyUnfollowedHtml
    ]);
    optionalDataAvailability = {
        pendingRequests: hasSelectedFile(DOM.pendingRequestsFile),
        recentRequests: hasSelectedFile(DOM.recentRequestsFile),
        recentlyUnfollowed: hasSelectedFile(DOM.recentlyUnfollowedFile)
    };

    calculateRelationshipLists();

    DOM.controlsSection.classList.remove("is-hidden");
    updateCounts();
    displayResults();
    refreshSavedSessionsManager();
}

function calculateRelationshipLists() {
    notFollowingBack = [];
    mutuals = [];
    notFollowedByMe = [];
    deletedFollowRequests = [];

    const followerMap = createUserMap(allFollowers);
    const followingMap = createUserMap(allFollowing);

    allFollowing.forEach(function (userAccount) {
        if (!followerMap.has(getNormalizedUser(userAccount))) {
            notFollowingBack.push(userAccount);
        } else {
            mutuals.push(userAccount);
        }
    });

    allFollowers.forEach(function (userAccount) {
        if (!followingMap.has(getNormalizedUser(userAccount))) {
            notFollowedByMe.push(userAccount);
        }
    });

    recentFollowRequests.forEach(function (userAccount) {
        if (!followingMap.has(getNormalizedUser(userAccount))) {
            deletedFollowRequests.push(userAccount);
        }
    });
}

function createUserMap(users) {
    const userMap = new Map();

    users.forEach(function (userAccount) {
        userMap.set(getNormalizedUser(userAccount), userAccount);
    });

    return userMap;
}

function normalizeUsername(username) {
    return String(username || "").trim().toLowerCase();
}

function getNormalizedUser(userAccount) {
    return userAccount.normalizedUser || normalizeUsername(userAccount.user);
}

function getCurrentData() {
    const dataByCategory = {
        [CATEGORY.NOT_FOLLOWING_BACK]: notFollowingBack,
        [CATEGORY.MUTUALS]: mutuals,
        [CATEGORY.NOT_FOLLOWED_BY_ME]: notFollowedByMe,
        [CATEGORY.ALL_FOLLOWERS]: allFollowers,
        [CATEGORY.ALL_FOLLOWING]: allFollowing,
        [CATEGORY.PENDING_REQUESTS]: pendingFollowRequests,
        [CATEGORY.DELETED_REQUESTS]: deletedFollowRequests,
        [CATEGORY.RECENTLY_UNFOLLOWED]: recentlyUnfollowed
    };

    return dataByCategory[activeCategory] || [];
}

function getFilteredData() {
    let filteredData = [...getCurrentData()];

    filteredData = filterBySearch(filteredData);
    filteredData = filterByCheckedState(filteredData);
    filteredData = filterByDateRange(filteredData);
    sortDataBySelectedOrder(filteredData);

    return filteredData;
}

function filterBySearch(data) {
    const searchTerm = DOM.searchBox.value.toLowerCase();

    return data.filter(function (userAccount) {
        return getNormalizedUser(userAccount).includes(searchTerm);
    });
}

function filterByCheckedState(data) {
    const checkedFilter = document.querySelector('input[name="checkFilter"]:checked').value;

    if (checkedFilter === "checked") {
        return data.filter(function (userAccount) {
            return userAccount.checked;
        });
    }

    if (checkedFilter === "unchecked") {
        return data.filter(function (userAccount) {
            return !userAccount.checked;
        });
    }

    return data;
}

function filterByDateRange(data) {
    const fromDateValue = DOM.fromDate.value ? new Date(DOM.fromDate.value) : null;
    const toDateValue = DOM.toDate.value ? new Date(DOM.toDate.value) : null;
    let filteredData = data;

    if (fromDateValue) {
        filteredData = filteredData.filter(function (userAccount) {
            return userAccount.date && userAccount.date >= fromDateValue;
        });
    }

    if (toDateValue) {
        const endDate = new Date(toDateValue);

        endDate.setHours(
            CONFIG.END_OF_DAY_HOURS,
            CONFIG.END_OF_DAY_MINUTES,
            CONFIG.END_OF_DAY_SECONDS,
            CONFIG.END_OF_DAY_MILLISECONDS
        );

        filteredData = filteredData.filter(function (userAccount) {
            return userAccount.date && userAccount.date <= endDate;
        });
    }

    return filteredData;
}

function sortDataBySelectedOrder(data) {
    const sortType = DOM.sortSelect.value;

    if (sortType === "az" || sortType === "za") {
        sortDataByUsername(data, sortType);
        return;
    }

    data.sort(function (firstAccount, secondAccount) {
        const firstTime = firstAccount.date ? firstAccount.date.getTime() : 0;
        const secondTime = secondAccount.date ? secondAccount.date.getTime() : 0;

        if (sortType === "oldest") {
            return firstTime - secondTime;
        }

        return secondTime - firstTime;
    });
}

function sortDataByUsername(data, sortType) {
    data.sort(function (firstAccount, secondAccount) {
        const firstUsername = getNormalizedUser(firstAccount);
        const secondUsername = getNormalizedUser(secondAccount);
        const comparison = firstUsername.localeCompare(secondUsername);

        return sortType === "za" ? -comparison : comparison;
    });
}

function getMissingFileForCategory(category) {
    const missingFilesByCategory = {
        [CATEGORY.PENDING_REQUESTS]: {
            input: DOM.pendingRequestsFile,
            source: "pendingRequests",
            fileName: "pending_follow_requests.html"
        },
        [CATEGORY.DELETED_REQUESTS]: {
            input: DOM.recentRequestsFile,
            source: "recentRequests",
            fileName: "recent_follow_requests.html"
        },
        [CATEGORY.RECENTLY_UNFOLLOWED]: {
            input: DOM.recentlyUnfollowedFile,
            source: "recentlyUnfollowed",
            fileName: "recently_unfollowed_profiles.html"
        }
    };

    const requiredFile = missingFilesByCategory[category];

    if (requiredFile && !isOptionalSourceAvailable(requiredFile.source, requiredFile.input)) {
        return requiredFile.fileName;
    }

    return "";
}

function isOptionalSourceAvailable(source, input) {
    return Boolean(optionalDataAvailability[source] || hasSelectedFile(input));
}

function detectInstagramExportVersion(htmlDocuments) {
    const versionPatterns = [
        /Instagram\s+export\s+version[:\s]+([^<\n\r]+)/i,
        /"instagram_export_version"\s*:\s*"([^"]+)"/i,
        /"export_version"\s*:\s*"([^"]+)"/i
    ];

    for (const html of htmlDocuments) {
        if (!html) {
            continue;
        }

        for (const pattern of versionPatterns) {
            const match = html.match(pattern);

            if (match && match[1]) {
                return match[1].trim();
            }
        }
    }

    return "";
}

/*=========================================
    DISPLAY & RENDERING
=========================================*/
function updateCounts() {
    DOM.countNotBack.innerText = notFollowingBack.length;
    DOM.countMutuals.innerText = mutuals.length;
    DOM.countDontBack.innerText = notFollowedByMe.length;
    DOM.countAllFollowers.innerText = allFollowers.length;
    DOM.countAllFollowing.innerText = allFollowing.length;
    DOM.countPendingRequests.innerText = pendingFollowRequests.length;
    DOM.countDeletedRequests.innerText = deletedFollowRequests.length;
    DOM.countRecentlyUnfollowed.innerText = recentlyUnfollowed.length;
}

function displayResults() {
    if (displayFrame) {
        window.cancelAnimationFrame(displayFrame);
        displayFrame = null;
    }

    const currentRenderToken = ++renderBatchToken;
    const missingFile = getMissingFileForCategory(activeCategory);

    updateResultsDescription();

    if (missingFile) {
        DOM.liveCount.innerText = "Upload required";
        DOM.results.innerHTML = renderEmptyState(`Please upload ${missingFile}`);
        return;
    }

    const fullData = getCurrentData();
    const filteredData = getFilteredData();

    DOM.liveCount.innerText = `Showing ${filteredData.length} of ${fullData.length} accounts`;
    renderResultsInBatches(filteredData, currentRenderToken);
}

function scheduleDisplayResults() {
    if (!("requestAnimationFrame" in window)) {
        displayResults();
        return;
    }

    if (displayFrame) {
        window.cancelAnimationFrame(displayFrame);
    }

    displayFrame = window.requestAnimationFrame(function () {
        displayFrame = null;
        displayResults();
    });
}

function updateResultsDescription() {
    DOM.resultsDescription.innerText = CATEGORY_DESCRIPTIONS[activeCategory] || "";
}

function renderUserList(users) {
    if (users.length === 0) {
        return renderEmptyState("No accounts match the current filters.");
    }

    return `<ul>${renderUserItems(users)}</ul>`;
}

function renderResultsInBatches(users, currentRenderToken) {
    if (users.length === 0) {
        DOM.results.innerHTML = renderEmptyState("No accounts match the current filters.");
        return;
    }

    DOM.results.innerHTML = '<ul id="resultsList"></ul>';
    appendUserBatch(users, 0, currentRenderToken);
}

function appendUserBatch(users, startIndex, currentRenderToken) {
    if (currentRenderToken !== renderBatchToken) {
        return;
    }

    const resultsList = document.getElementById("resultsList");

    if (!resultsList) {
        return;
    }

    const endIndex = Math.min(startIndex + CONFIG.RENDER_BATCH_SIZE, users.length);

    resultsList.insertAdjacentHTML("beforeend", renderUserItems(users.slice(startIndex, endIndex)));

    if (endIndex < users.length) {
        scheduleRender(function () {
            appendUserBatch(users, endIndex, currentRenderToken);
        });
    }
}

function scheduleRender(callback) {
    if ("requestAnimationFrame" in window) {
        window.requestAnimationFrame(callback);
        return;
    }

    setTimeout(callback, 0);
}

function renderUserItems(users) {
    let html = "";

    users.forEach(function (userAccount) {
        const dateText = userAccount.date ? userAccount.date.toLocaleString() : "No date";
        const nameText = userAccount.name ? `<small>${escapeHTML(userAccount.name)}</small>` : "";

        html += `
        <li>
            <div>
                <input type="checkbox" data-username="${escapeAttribute(userAccount.user)}" ${userAccount.checked ? "checked" : ""}>
                <a href="${escapeAttribute(userAccount.link)}" target="_blank" rel="noopener noreferrer">${escapeHTML(userAccount.user)}</a>
                ${nameText}
                <small>(${escapeHTML(dateText)})</small>
            </div>
        </li>`;
    });

    return html;
}

function renderEmptyState(message) {
    return `<div class="empty-state">${escapeHTML(message)}</div>`;
}

function escapeHTML(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function escapeAttribute(value) {
    return escapeHTML(value);
}

function showProgress(total) {
    DOM.results.innerHTML = `
        <div>
            <p id="progressText">Opening 0 / ${total} | 0% complete</p>
            <div class="progress-bar">
                <div class="progress-fill" id="progressFill"></div>
            </div>
        </div>
    `;
}

function updateProgress(total) {
    const progressFill = document.getElementById("progressFill");
    const progressText = document.getElementById("progressText");
    const percent = (autoOpenIndex / total) * 100;
    const remainingSeconds = calculateRemainingAutoOpenSeconds(total);
    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;

    progressFill.style.width = `${percent}%`;
    progressText.innerText = `Opening ${autoOpenIndex} / ${total} | ${Math.round(percent)}% complete | Remaining: ${minutes}m ${seconds}s`;
}

/*=========================================
    FILTERING & SORTING
=========================================*/
function clearDateFilter() {
    DOM.fromDate.value = "";
    DOM.toDate.value = "";
    displayResults();
}

/*=========================================
    USER ACTIONS
=========================================*/
function switchTab(category, element) {
    activeCategory = category;

    document.querySelectorAll(".tab").forEach(function (tab) {
        tab.classList.remove("activeTab");
    });

    element.classList.add("activeTab");
    stopAutoOpen(false);

    const missingFile = getMissingFileForCategory(activeCategory);

    if (missingFile) {
        alert(`Please upload ${missingFile}`);
    }

    displayResults();
}

function toggleCheck(username) {
    const normalizedUsername = normalizeUsername(username);
    const userAccount = getCurrentData().find(function (account) {
        return getNormalizedUser(account) === normalizedUsername;
    });

    if (userAccount) {
        userAccount.checked = !userAccount.checked;
    }

    displayResults();
}

function copyUsernames() {
    const missingFile = getMissingFileForCategory(activeCategory);

    if (missingFile) {
        alert(`Please upload ${missingFile}`);
        return;
    }

    const usernames = getFilteredData().map(function (userAccount) {
        return userAccount.user;
    });

    copyTextToClipboard(usernames.join("\n"));
}

function copyTextToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () {
            alert("Copied!");
        }).catch(function () {
            fallbackCopyText(text);
        });
        return;
    }

    fallbackCopyText(text);
}

function fallbackCopyText(text) {
    const textArea = document.createElement("textarea");

    textArea.value = text;
    textArea.setAttribute("readonly", "");
    textArea.style.position = "fixed";
    textArea.style.left = "-999px";
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand("copy");
    document.body.removeChild(textArea);
    alert("Copied!");
}

/*=========================================
    AUTO OPEN FEATURES
=========================================*/
function toggleAutoOpen() {
    const missingFile = getMissingFileForCategory(activeCategory);

    if (missingFile) {
        alert(`Please upload ${missingFile}`);
        return;
    }

    if (autoOpenInterval) {
        isAutoOpenPaused = !isAutoOpenPaused;
        DOM.autoButton.innerText = isAutoOpenPaused ? "Resume" : "Pause";
        return;
    }

    autoOpenQueue = getFilteredData();

    if (autoOpenQueue.length === 0) {
        alert("No accounts to open.");
        return;
    }

    autoOpenIndex = 0;
    isAutoOpenPaused = false;
    DOM.autoButton.innerText = "Pause";

    showProgress(autoOpenQueue.length);
    startAutoLoop();
}

function startAutoLoop() {
    autoOpenInterval = setInterval(function () {
        if (isAutoOpenPaused) {
            return;
        }

        if (autoOpenIndex >= autoOpenQueue.length) {
            stopAutoOpen();
            return;
        }

        window.open(autoOpenQueue[autoOpenIndex].link, "_blank");
        autoOpenIndex++;
        updateProgress(autoOpenQueue.length);
    }, CONFIG.AUTO_OPEN_DELAY_MS);
}

function stopAutoOpen(shouldRender = true) {
    clearInterval(autoOpenInterval);
    autoOpenInterval = null;
    autoOpenIndex = 0;
    isAutoOpenPaused = false;
    DOM.autoButton.innerText = `Start Auto Open (${getAutoOpenDelaySeconds()}s delay)`;

    if (shouldRender) {
        displayResults();
    }
}

function calculateRemainingAutoOpenSeconds(total) {
    return (total - autoOpenIndex) * getAutoOpenDelaySeconds();
}

function getAutoOpenDelaySeconds() {
    return CONFIG.AUTO_OPEN_DELAY_MS / 1000;
}

/*=========================================
    EXPORT FUNCTIONS
=========================================*/
function exportHTML() {
    const missingFile = getMissingFileForCategory(activeCategory);

    if (missingFile) {
        alert(`Please upload ${missingFile}`);
        return;
    }

    let html = "<!DOCTYPE html><html><head><meta charset=\"UTF-8\"><title>InstaMirror Export</title></head><body><ul>";

    getFilteredData().forEach(function (userAccount) {
        html += `<li><a href="${escapeAttribute(userAccount.link)}" target="_blank" rel="noopener noreferrer">${escapeHTML(userAccount.user)}</a></li>`;
    });

    html += "</ul></body></html>";

    const blob = new Blob([html], { type: "text/html" });
    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);
    link.download = CONFIG.EXPORT_FILENAME;
    link.click();
    URL.revokeObjectURL(link.href);
}

/*=========================================
    DARK MODE
=========================================*/
function toggleDark() {
    document.body.classList.toggle("dark");
}
