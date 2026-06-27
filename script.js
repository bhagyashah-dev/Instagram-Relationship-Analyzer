/*=========================================
    CONFIGURATION
=========================================*/
const CONFIG = {
    AUTO_OPEN_DELAY_MS: 4000,
    EXPORT_FILENAME: "instagram_export.html",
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
    ALL_FOLLOWING: "allFollowing"
};

/*=========================================
    GLOBAL VARIABLES
=========================================*/
let notFollowingBack = [];
let mutuals = [];
let notFollowedByMe = [];
let allFollowers = [];
let allFollowing = [];
let activeCategory = CATEGORY.NOT_FOLLOWING_BACK;

let autoOpenInterval = null;
let autoOpenIndex = 0;
let autoOpenQueue = [];
let isAutoOpenPaused = false;

/*=========================================
    INITIALIZATION
=========================================*/
const DOM = {
    followersFile: document.getElementById("followersFile"),
    followingFile: document.getElementById("followingFile"),
    controlsSection: document.getElementById("controlsSection"),
    searchBox: document.getElementById("searchBox"),
    sortSelect: document.getElementById("sortSelect"),
    fromDate: document.getElementById("fromDate"),
    toDate: document.getElementById("toDate"),
    autoButton: document.getElementById("autoBtn"),
    liveCount: document.getElementById("liveCount"),
    results: document.getElementById("results"),
    countNotBack: document.getElementById("countNotBack"),
    countMutuals: document.getElementById("countMutuals"),
    countDontBack: document.getElementById("countDontBack"),
    countAllFollowers: document.getElementById("countAllFollowers"),
    countAllFollowing: document.getElementById("countAllFollowing")
};

document.addEventListener("keydown", function (event) {
    if (event.key.toLowerCase() === "a") {
        toggleAutoOpen();
    }
});

/*=========================================
    FILE HANDLING
=========================================*/
function readFile(file) {
    return new Promise(function (resolve) {
        const reader = new FileReader();

        reader.onload = function (event) {
            resolve(event.target.result);
        };

        reader.readAsText(file);
    });
}

/*=========================================
    DATA EXTRACTION
=========================================*/
function extractFollowers(html) {
    return extractInstagramUsers(html, "a");
}

function extractFollowing(html) {
    return extractInstagramUsers(html, "h2");
}

function extractInstagramUsers(html, usernameSelector) {
    const container = document.createElement("div");
    const users = [];

    container.innerHTML = html;

    container.querySelectorAll("div.pam").forEach(function (block) {
        const usernameElement = block.querySelector(usernameSelector);
        const linkElement = block.querySelector("a");
        const dateElement = block.querySelector("div div div + div");

        if (usernameElement && linkElement && dateElement) {
            users.push({
                user: usernameElement.textContent.trim(),
                link: linkElement.href,
                date: new Date(dateElement.textContent.trim()),
                checked: false
            });
        }
    });

    return users;
}

/*=========================================
    DATA PROCESSING
=========================================*/
async function compare() {
    allFollowers = extractFollowers(await readFile(DOM.followersFile.files[0]));
    allFollowing = extractFollowing(await readFile(DOM.followingFile.files[0]));

    notFollowingBack = [];
    mutuals = [];
    notFollowedByMe = [];

    const followerMap = createUserMap(allFollowers);
    const followingMap = createUserMap(allFollowing);

    allFollowing.forEach(function (userAccount) {
        if (!followerMap[userAccount.user]) {
            notFollowingBack.push(userAccount);
        } else {
            mutuals.push(userAccount);
        }
    });

    allFollowers.forEach(function (userAccount) {
        if (!followingMap[userAccount.user]) {
            notFollowedByMe.push(userAccount);
        }
    });

    DOM.controlsSection.classList.remove("is-hidden");
    updateCounts();
    displayResults();
}

function createUserMap(users) {
    const userMap = {};

    users.forEach(function (userAccount) {
        userMap[userAccount.user] = userAccount;
    });

    return userMap;
}

function getCurrentData() {
    const dataByCategory = {
        [CATEGORY.NOT_FOLLOWING_BACK]: notFollowingBack,
        [CATEGORY.MUTUALS]: mutuals,
        [CATEGORY.NOT_FOLLOWED_BY_ME]: notFollowedByMe,
        [CATEGORY.ALL_FOLLOWERS]: allFollowers,
        [CATEGORY.ALL_FOLLOWING]: allFollowing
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
        return userAccount.user.toLowerCase().includes(searchTerm);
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
            return userAccount.date >= fromDateValue;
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
            return userAccount.date <= endDate;
        });
    }

    return filteredData;
}

function sortDataBySelectedOrder(data) {
    const sortType = DOM.sortSelect.value;

    if (sortType === "newest") {
        data.sort(function (firstAccount, secondAccount) {
            return secondAccount.date - firstAccount.date;
        });
    }

    if (sortType === "oldest") {
        data.sort(function (firstAccount, secondAccount) {
            return firstAccount.date - secondAccount.date;
        });
    }
}

function normalizeCategory(category) {
    return category;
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
}

function displayResults() {
    const fullData = getCurrentData();
    const filteredData = getFilteredData();

    DOM.liveCount.innerText = `Showing ${filteredData.length} of ${fullData.length} accounts`;
    DOM.results.innerHTML = renderUserList(filteredData);
}

function renderUserList(users) {
    let html = "<ul>";

    users.forEach(function (userAccount) {
        html += `
        <li>
            <div>
                <input type="checkbox" ${userAccount.checked ? "checked" : ""}
                onchange="toggleCheck('${userAccount.user}')">
                <a href="${userAccount.link}" target="_blank">${userAccount.user}</a>
                <small>(${userAccount.date.toLocaleString()})</small>
            </div>
        </li>`;
    });

    html += "</ul>";

    return html;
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
    activeCategory = normalizeCategory(category);

    document.querySelectorAll(".tab").forEach(function (tab) {
        tab.classList.remove("activeTab");
    });

    element.classList.add("activeTab");
    stopAutoOpen();
    displayResults();
}

function toggleCheck(username) {
    const userAccount = getCurrentData().find(function (account) {
        return account.user === username;
    });

    userAccount.checked = !userAccount.checked;
    displayResults();
}

function copyUsernames() {
    const usernames = getFilteredData().map(function (userAccount) {
        return userAccount.user;
    });

    navigator.clipboard.writeText(usernames.join("\n"));
    alert("Copied!");
}

/*=========================================
    AUTO OPEN FEATURES
=========================================*/
function toggleAutoOpen() {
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

function stopAutoOpen() {
    clearInterval(autoOpenInterval);
    autoOpenInterval = null;
    autoOpenIndex = 0;
    isAutoOpenPaused = false;
    DOM.autoButton.innerText = `Start Auto Open (${getAutoOpenDelaySeconds()}s delay)`;
    displayResults();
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
    let html = "<html><body><ul>";

    getFilteredData().forEach(function (userAccount) {
        html += `<li><a href="${userAccount.link}" target="_blank">${userAccount.user}</a></li>`;
    });

    html += "</ul></body></html>";

    const blob = new Blob([html], { type: "text/html" });
    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);
    link.download = CONFIG.EXPORT_FILENAME;
    link.click();
}

/*=========================================
    DARK MODE
=========================================*/
function toggleDark() {
    document.body.classList.toggle("dark");
}
