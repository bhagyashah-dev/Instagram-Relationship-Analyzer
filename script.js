/*=========================================
    CONFIGURATION
=========================================*/
const CONFIG = {
    AUTO_OPEN_DELAY_MS: 4000,
    EXPORT_FILENAME: "instamirror_export.html",
    INSTAGRAM_PROFILE_BASE_URL: "https://www.instagram.com/",
    OPTIONAL_UPLOADS_STORAGE_KEY: "instagramAnalyzerOptionalUploadsExpanded",
    OPTIONAL_STATS_STORAGE_KEY: "instagramAnalyzerOptionalStatsExpanded",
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
    controlsSection: document.getElementById("controlsSection"),
    searchBox: document.getElementById("searchBox"),
    sortSelect: document.getElementById("sortSelect"),
    fromDate: document.getElementById("fromDate"),
    toDate: document.getElementById("toDate"),
    autoButton: document.getElementById("autoBtn"),
    liveCount: document.getElementById("liveCount"),
    resultsDescription: document.getElementById("resultsDescription"),
    results: document.getElementById("results"),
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

/*=========================================
    PROGRESSIVE WEB APP
=========================================*/
function registerServiceWorker() {
    if (!("serviceWorker" in navigator) || !window.isSecureContext) {
        return;
    }

    window.addEventListener("load", function () {
        navigator.serviceWorker.register("sw.js").catch(function () {
            return;
        });
    });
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

    calculateRelationshipLists();

    DOM.controlsSection.classList.remove("is-hidden");
    updateCounts();
    displayResults();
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
            fileName: "pending_follow_requests.html"
        },
        [CATEGORY.DELETED_REQUESTS]: {
            input: DOM.recentRequestsFile,
            fileName: "recent_follow_requests.html"
        },
        [CATEGORY.RECENTLY_UNFOLLOWED]: {
            input: DOM.recentlyUnfollowedFile,
            fileName: "recently_unfollowed_profiles.html"
        }
    };

    const requiredFile = missingFilesByCategory[category];

    if (requiredFile && !hasSelectedFile(requiredFile.input)) {
        return requiredFile.fileName;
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
