

const bible = {
    "Genesis": 50,
    "Exodus": 40,
    "Leviticus": 27,
    "Numbers": 36,
    "Deuteronomy": 34,
    "Joshua": 24,
    "Judges": 21,
    "Ruth": 4,
    "1 Samuel": 31,
    "2 Samuel": 24,
    "1 Kings": 22,
    "2 Kings": 25,
    "1 Chronicles": 29,
    "2 Chronicles": 36,
    "Ezra": 10,
    "Nehemiah": 13,
    "Esther": 10,
    "Job": 42,
    "Psalms": 150,
    "Proverbs": 31,
    "Ecclesiastes": 12,
    "Song of Solomon": 8,
    "Isaiah": 66,
    "Jeremiah": 52,
    "Lamentations": 5,
    "Ezekiel": 48,
    "Daniel": 12,
    "Hosea": 14,
    "Joel": 3,
    "Amos": 9,
    "Obadiah": 1,
    "Jonah": 4,
    "Micah": 7,
    "Nahum": 3,
    "Habakkuk": 3,
    "Zephaniah": 3,
    "Haggai": 2,
    "Zechariah": 14,
    "Malachi": 4,
    "Matthew": 28,
    "Mark": 16,
    "Luke": 24,
    "John": 21,
    "Acts": 28,
    "Romans": 16,
    "1 Corinthians": 16,
    "2 Corinthians": 13,
    "Galatians": 6,
    "Ephesians": 6,
    "Philippians": 4,
    "Colossians": 4,
    "1 Thessalonians": 5,
    "2 Thessalonians": 3,
    "1 Timothy": 6,
    "2 Timothy": 4,
    "Titus": 3,
    "Philemon": 1,
    "Hebrews": 13,
    "James": 5,
    "1 Peter": 5,
    "2 Peter": 3,
    "1 John": 5,
    "2 John": 1,
    "3 John": 1,
    "Jude": 1,
    "Revelation": 22
};



// Load previous reading history
let readingHistory = JSON.parse(
    localStorage.getItem("bible-history-2027")
);

// Migrate old reading progress
if (readingHistory === null) {

    const oldProgress = JSON.parse(
        localStorage.getItem("bible-2027")
    ) || {};

    readingHistory = {};

    for (const [book, chapters] of Object.entries(oldProgress)) {

        readingHistory[book] = {};

        for (const chapter of chapters) {
            readingHistory[book][chapter] = [null];
        }
    }

    localStorage.setItem(
        "bible-history-2027",
        JSON.stringify(readingHistory)
    );
}

let progress = {};

// Generate unique chapter progress
function syncProgress() {

    progress = {};

    for (const [book, chapters] of Object.entries(readingHistory)) {

        progress[book] = Object.keys(chapters)
            .filter(chapter => chapters[chapter].length > 0)
            .map(Number);
    }
}

// Save reading history
function saveHistory() {

    localStorage.setItem(
        "bible-history-2027",
        JSON.stringify(readingHistory)
    );

    syncProgress();
}

// Get today's local date
function getToday() {

    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Default reading date within the tracked year
function getDefaultDate() {

    const today = getToday();

    if (today < "2027-01-01") return "2027-01-01";
    if (today > "2027-12-31") return "2027-12-31";

    return today;
}

syncProgress();




function renderBible() {
    const container = document.getElementById("bible");

    // Remember expanded books
    const openBooks = Array.from(
        container.querySelectorAll("details[open]")
    ).map(element => element.dataset.book);

    container.innerHTML = "";

    // Get search and filter values
    const search = document.getElementById("book-search")
        .value.toLowerCase().trim();

    const testament = document.getElementById(
        "testament-filter"
    ).value;

    const status = document.getElementById(
        "status-filter"
    ).value;

    let visibleBooks = 0;
    let lastTestament = "";

    for (const [index, [book, chapters]] of
        Object.entries(bible).entries()) {

        const readChapters = progress[book] || [];
        const readCount = readChapters.length;

        const bookTestament = index < 39 ? "ot" : "nt";

        // Search filter
        if (!book.toLowerCase().includes(search)) {
            continue;
        }

        // Testament filter
        if (testament !== "all" &&
            testament !== bookTestament) {
            continue;
        }

        // Reading status filters
        if (status === "completed" && readCount !== chapters) {
            continue;
        }

        if (status === "progress" &&
            (readCount === 0 || readCount === chapters)) {
            continue;
        }

        if (status === "unread" && readCount !== 0) {
            continue;
        }

        // Add Testament heading
        if (lastTestament !== bookTestament) {
            const heading = document.createElement("h2");

            heading.textContent = bookTestament === "ot"
                ? "Old Testament"
                : "New Testament";

            container.appendChild(heading);
            lastTestament = bookTestament;
        }

        visibleBooks++;

        const bookDiv = document.createElement("details");
        bookDiv.className = "book";
        bookDiv.dataset.book = book;
        bookDiv.open = openBooks.includes(book);

        const percentage = (readCount / chapters) * 100;
        const completed = readCount === chapters;

        bookDiv.innerHTML = `
            <summary>
                <span>${completed ? "✓ " : ""}${book}</span>
                <span>${readCount} / ${chapters}</span>
            </summary>

            <div class="progress-bar">
                <div class="progress-fill"
                     style="width: ${percentage}%">
                </div>
            </div>

            <div class="chapter-grid"></div>

            <button class="complete-book">
                ${completed
                    ? "Clear Book Progress"
                    : "Mark Entire Book as Read"}
            </button>
        `;

        const chapterGrid = bookDiv.querySelector(".chapter-grid");

        for (let i = 1; i <= chapters; i++) {
            const button = document.createElement("button");

            button.textContent = i;
            button.className = "chapter";


const timesRead = getReadings(book, i).length;

if (timesRead > 0) {
    button.classList.add("read");
}

if (timesRead > 1) {

    const badge = document.createElement("span");

    badge.className = "reading-badge";
    badge.textContent = `${timesRead}×`;

    button.appendChild(badge);
}

button.title = `${book} ${i} — Read ${timesRead} times`;


            button.onclick = () => toggleChapter(book, i);

            chapterGrid.appendChild(button);
        }

        // Entire book button
        bookDiv.querySelector(".complete-book").onclick =
            () => toggleBook(book);

        container.appendChild(bookDiv);
    }

    // Display number of matching books
    document.getElementById("results-count").textContent =
        `${visibleBooks} of 66 books`;

    // Show a message if no books match
    if (visibleBooks === 0) {
        container.innerHTML = `
            <p class="empty-message">
                No books match your search.
            </p>
        `;
    }

    updateDashboard();
    updateActivity();
}




let selectedBook = null;
let selectedChapter = null;

function getReadings(book, chapter) {
    return readingHistory[book]?.[chapter] || [];
}

function addReading(book, chapter, date) {

    if (!readingHistory[book]) {
        readingHistory[book] = {};
    }

    if (!readingHistory[book][chapter]) {
        readingHistory[book][chapter] = [];
    }

    readingHistory[book][chapter].push(date);

    saveHistory();
    renderBible();
}

function toggleChapter(book, chapter) {

    const readings = getReadings(book, chapter);

    if (readings.length === 0) {

        // Automatically record first reading during 2027
        const today = getToday();

        if (today.startsWith("2027-")) {
            addReading(book, chapter, today);
        } else {
            openReadingDialog(book, chapter);
        }

    } else {

        // Open history for previously read chapters
        openReadingDialog(book, chapter);

    }
}

function openReadingDialog(book, chapter) {

    selectedBook = book;
    selectedChapter = chapter;

    document.getElementById("reading-date").value =
        getDefaultDate();

    renderReadingDialog();

    document.getElementById("reading-dialog").showModal();
}

function renderReadingDialog() {

    const readings = getReadings(
        selectedBook,
        selectedChapter
    );

    document.getElementById("dialog-title").textContent =
        `${selectedBook} ${selectedChapter}`;

    document.getElementById("reading-count").textContent =
        `Read ${readings.length} ${readings.length === 1
            ? "time"
            : "times"}`;

    const container = document.getElementById("reading-dates");

    container.innerHTML = "";

    if (readings.length === 0) {
        container.textContent = "No readings recorded yet.";
    }

    readings.forEach((date, index) => {

        const entry = document.createElement("div");
        entry.className = "reading-entry";

        const formattedDate = date
            ? new Date(date + "T12:00:00").toLocaleDateString(
                "en-AU",
                {
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                }
            )
            : "Date unknown";

        entry.innerHTML = `
            <span>${formattedDate}</span>
            <button class="remove-reading">Remove</button>
        `;

        entry.querySelector("button").onclick = () => {

            if (!confirm("Remove this reading?")) return;

            readingHistory[selectedBook][selectedChapter]
                .splice(index, 1);

            saveHistory();
            renderBible();
            renderReadingDialog();
        };

        container.appendChild(entry);
    });
}



function updateDashboard() {

    let totalRead = 0;
    let booksCompleted = 0;
    let otRead = 0;
    let ntRead = 0;

    let bookIndex = 0;

    for (const [book, chapters] of Object.entries(bible)) {

        const readCount = (progress[book] || []).length;

        totalRead += readCount;

        // Check whether the book is completed
        if (readCount === chapters) {
            booksCompleted++;
        }

        // Separate Old and New Testament progress
        if (bookIndex < 39) {
            otRead += readCount;
        } else {
            ntRead += readCount;
        }

        bookIndex++;
    }

    // Calculate percentages
    const overallPercentage = (totalRead / 1189) * 100;
    const otPercentage = (otRead / 929) * 100;
    const ntPercentage = (ntRead / 260) * 100;

    // Update chapters read
    document.getElementById("chapters-read").textContent =
        totalRead.toLocaleString();

    // Update completed books
    document.getElementById("books-completed").textContent =
        `${booksCompleted} / 66`;

    document.getElementById("books-remaining").textContent =
        `${66 - booksCompleted} books remaining`;

    // Update Old Testament
    document.getElementById("ot-percentage").textContent =
        `${otPercentage.toFixed(1)}%`;

    document.getElementById("ot-count").textContent =
        `${otRead} of 929 chapters`;

    // Update New Testament
    document.getElementById("nt-percentage").textContent =
        `${ntPercentage.toFixed(1)}%`;

    document.getElementById("nt-count").textContent =
        `${ntRead} of 260 chapters`;

    // Update overall progress
    document.getElementById("overall-percentage").textContent =
        `${overallPercentage.toFixed(1)}%`;

    document.getElementById("overall-progress-fill").style.width =
        `${overallPercentage}%`;


    document.getElementById("chapters-remaining").textContent =
        `${(1189 - totalRead).toLocaleString()} chapters remaining`;

    let totalReadings = 0;

    for (const chapters of Object.values(readingHistory)) {

        for (const dates of Object.values(chapters)) {

            totalReadings += dates.length;

        }
    }

    document.getElementById("total-readings").textContent =
        totalReadings.toLocaleString();
}


document.getElementById("book-search")
    .addEventListener("input", renderBible);

document.getElementById("testament-filter")
    .addEventListener("change", renderBible);

document.getElementById("status-filter")
    .addEventListener("change", renderBible);


function toggleBook(book) {

    const chapters = bible[book];
    const readCount = (progress[book] || []).length;

    if (readCount === chapters) {

        const confirmed = confirm(
            `Delete ALL reading history for ${book}?`
        );

        if (!confirmed) return;

        readingHistory[book] = {};

    } else {

        const date = prompt(
            "Enter the reading date (YYYY-MM-DD):",
            getDefaultDate()
        );

        if (date === null) return;

        const parsed = new Date(date + "T00:00:00Z");

        const validDate =
            /^\d{4}-\d{2}-\d{2}$/.test(date) &&
            date.startsWith("2027-") &&
            !isNaN(parsed.getTime()) &&
            parsed.toISOString().slice(0, 10) === date;

        if (!validDate) {
            alert("Please enter a valid date in 2027.");
            return;
        }

        if (!readingHistory[book]) {
            readingHistory[book] = {};
        }

        for (let i = 1; i <= chapters; i++) {

            if (getReadings(book, i).length === 0) {
                readingHistory[book][i] = [date];
            }
        }
    }

    saveHistory();
    renderBible();


}


document.getElementById("close-dialog").onclick = () => {
    document.getElementById("reading-dialog").close();
};

document.getElementById("add-reading").onclick = () => {

    const dateInput = document.getElementById("reading-date");

    if (!dateInput.reportValidity()) {
        return;
    }

    addReading(
        selectedBook,
        selectedChapter,
        dateInput.value
    );

    renderReadingDialog();
};


function getDailyReadings() {

    const dailyReadings = {};

    for (const [book, chapters] of
        Object.entries(readingHistory)) {

        for (const [chapter, dates] of
            Object.entries(chapters)) {

            for (const date of dates) {

                // Ignore readings with unknown dates
                if (!date || !date.startsWith("2027-")) {
                    continue;
                }

                if (!dailyReadings[date]) {
                    dailyReadings[date] = [];
                }

                dailyReadings[date].push({
                    book: book,
                    chapter: Number(chapter)
                });
            }
        }
    }

    return dailyReadings;
}

function previousDay(date) {

    const day = new Date(date + "T00:00:00Z");

    day.setUTCDate(day.getUTCDate() - 1);

    return day.toISOString().slice(0, 10);
}

function updateActivity() {

    const dailyReadings = getDailyReadings();
    const today = getToday();

    // Exclude future dates from activity statistics
    const dates = Object.keys(dailyReadings)
        .filter(date => date <= today)
        .sort();

    const dateSet = new Set(dates);

    const daysRead = dates.length;

    let totalReadings = 0;

    for (const date of dates) {
        totalReadings += dailyReadings[date].length;
    }

    // Calculate longest streak
    let longestStreak = 0;
    let runningStreak = 0;
    let lastDate = null;

    for (const date of dates) {

        if (lastDate === previousDay(date)) {
            runningStreak++;
        } else {
            runningStreak = 1;
        }

        longestStreak = Math.max(
            longestStreak,
            runningStreak
        );

        lastDate = date;
    }

    // Calculate current streak
    let currentStreak = 0;
    let streakDate = today;

    // Preserve the streak if today is not yet read
    if (!dateSet.has(streakDate)) {
        streakDate = previousDay(streakDate);
    }

    while (dateSet.has(streakDate)) {

        currentStreak++;
        streakDate = previousDay(streakDate);
    }

    // Calculate daily average
    const average = daysRead > 0
        ? totalReadings / daysRead
        : 0;

    document.getElementById("days-read").textContent =
        daysRead;

    document.getElementById("current-streak").textContent =
        currentStreak;

    document.getElementById("longest-streak").textContent =
        longestStreak;

    document.getElementById("daily-average").textContent =
        average.toFixed(1);

    renderCalendar(dailyReadings);
}

let selectedCalendarDate = null;

function renderCalendar(dailyReadings) {

    const calendar = document.getElementById(
        "reading-calendar"
    );

    calendar.innerHTML = "";

    const year = 2027;

    const firstDay = new Date(Date.UTC(year, 0, 1));

    const lastDay = new Date(Date.UTC(year, 11, 31));

    // Monday is the first day of the week
    const offset = (firstDay.getUTCDay() + 6) % 7;

    let dayIndex = 0;

    for (
        let date = new Date(firstDay);
        date <= lastDay;
        date.setUTCDate(date.getUTCDate() + 1)
    ) {

        const dateString = date.toISOString().slice(0, 10);

        const readings = dailyReadings[dateString] || [];

        const count = readings.length;

        const position = dayIndex + offset;

        const week = Math.floor(position / 7) + 1;

        const weekday = position % 7;

        // Display month names
        if (date.getUTCDate() === 1) {

            const monthLabel = document.createElement("div");

            monthLabel.className = "calendar-month";

            monthLabel.textContent =
                date.toLocaleDateString("en-AU", {
                    month: "short",
                    timeZone: "UTC"
                });

            monthLabel.style.gridColumn = week;
            monthLabel.style.gridRow = 1;

            calendar.appendChild(monthLabel);
        }

        // Determine colour intensity
        let level = 0;

        if (count >= 10) {
            level = 4;
        } else if (count >= 6) {
            level = 3;
        } else if (count >= 3) {
            level = 2;
        } else if (count >= 1) {
            level = 1;
        }

        const square = document.createElement("button");

        square.type = "button";

        square.className = `calendar-day level-${level}`;

        if (selectedCalendarDate === dateString) {
            square.classList.add("selected");
        }

        square.style.gridColumn = week;
        square.style.gridRow = weekday + 2;

        square.title =
            `${dateString}: ${count} chapter readings`;

        square.setAttribute("aria-label", square.title);

        square.onclick = () => {

            selectedCalendarDate = dateString;

            renderCalendar(dailyReadings);
        };

        calendar.appendChild(square);

        dayIndex++;
    }

    if (selectedCalendarDate) {
        showDayHistory(
            selectedCalendarDate,
            dailyReadings[selectedCalendarDate] || []
        );
    }
}

function showDayHistory(date, readings) {

    const container = document.getElementById(
        "selected-day-history"
    );

    const formattedDate = new Date(
        date + "T12:00:00"
    ).toLocaleDateString("en-AU", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    container.innerHTML = `
        <h3>${formattedDate}</h3>
        <p>${readings.length} chapter readings</p>
    `;

    if (readings.length === 0) {

        container.innerHTML += `
            <p>No readings recorded for this day.</p>
        `;

        return;
    }

    for (const reading of readings) {

        const entry = document.createElement("div");

        entry.className = "daily-reading-entry";

        entry.textContent =
            `${reading.book} ${reading.chapter}`;

        container.appendChild(entry);
    }
}

renderBible();


if ("serviceWorker" in navigator) {

    window.addEventListener("load", () => {

        navigator.serviceWorker
            .register("./service-worker.js")
            .then(registration => {

                console.log(
                    "Service worker registered successfully",
                    registration
                );

            })
            .catch(error => {

                console.error(
                    "Service worker registration failed",
                    error
                );

            });

    });

}


// =================================
// APP NAVIGATION
// =================================

const navButtons = document.querySelectorAll(".nav-button");
const appPages = document.querySelectorAll(".app-page");

function showPage(pageId) {

    appPages.forEach(page => {
        page.hidden = page.id !== pageId;
    });

    navButtons.forEach(button => {

        const isActive = button.dataset.page === pageId;

        button.classList.toggle("active", isActive);

        if (isActive) {
            button.setAttribute("aria-current", "page");
        } else {
            button.removeAttribute("aria-current");
        }

    });

    window.scrollTo(0, 0);

}

navButtons.forEach(button => {

    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });

});

showPage("dashboard-page");


// =================================
// QUICK READING LOG
// =================================

const quickDialog = document.getElementById("quick-log-dialog");
const quickBook = document.getElementById("quick-book");
const quickStart = document.getElementById("quick-start");
const quickEnd = document.getElementById("quick-end");
const quickDate = document.getElementById("quick-date");
const quickPreview = document.getElementById("quick-preview");
const quickSave = document.getElementById("save-quick-log");

// Add all 66 Bible books to the dropdown

for (const book of Object.keys(bible)) {

    const option = document.createElement("option");

    option.value = book;
    option.textContent = book;

    quickBook.appendChild(option);

}

// Check whether the chapter range is valid

function validQuickRange() {

    const start = Number(quickStart.value);
    const end = Number(quickEnd.value);
    const maximum = bible[quickBook.value];

    return Number.isInteger(start) &&
           Number.isInteger(end) &&
           start >= 1 &&
           end >= start &&
           end <= maximum;

}

// Update the reading preview

function updateQuickPreview() {

    const book = quickBook.value;
    const start = Number(quickStart.value);
    const end = Number(quickEnd.value);

    if (!validQuickRange()) {

        quickPreview.textContent =
            "Please enter a valid chapter range.";

        quickSave.disabled = true;

        return;

    }

    const count = end - start + 1;

    const reference = start === end
        ? `${book} ${start}`
        : `${book} ${start}–${end}`;

    quickPreview.textContent =
        `${reference} • ${count} chapter ${count === 1 ? "reading" : "readings"}`;

    quickSave.textContent =
        `Record ${count} ${count === 1 ? "Chapter" : "Chapters"}`;

    quickSave.disabled = false;

}

// Update chapter limits when changing books

function updateQuickLimits() {

    const maximum = bible[quickBook.value];

    quickStart.max = maximum;
    quickEnd.max = maximum;

    quickStart.value = 1;
    quickEnd.value = 1;

    updateQuickPreview();

}

// Open the logging window

document.getElementById("open-quick-log").onclick = () => {

    quickDate.value = getDefaultDate();

    updateQuickLimits();

    quickDialog.showModal();

};

// Close the logging window

document.getElementById("close-quick-log").onclick = () => {

    quickDialog.close();

};

// Update the preview when values change

quickBook.addEventListener("change", updateQuickLimits);

quickStart.addEventListener("input", updateQuickPreview);

quickEnd.addEventListener("input", updateQuickPreview);

// Save the entire reading session

document.getElementById("quick-log-form")
    .addEventListener("submit", event => {

        event.preventDefault();

        if (!validQuickRange()) return;

        if (!quickDate.reportValidity()) return;

        const book = quickBook.value;
        const start = Number(quickStart.value);
        const end = Number(quickEnd.value);
        const date = quickDate.value;

        if (!readingHistory[book]) {
            readingHistory[book] = {};
        }

        for (let chapter = start; chapter <= end; chapter++) {

            if (!readingHistory[book][chapter]) {
                readingHistory[book][chapter] = [];
            }

            readingHistory[book][chapter].push(date);

        }

        saveHistory();

        renderBible();

        quickDialog.close();

    });

// =================================
// DARK MODE
// =================================

const themeToggle = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");

const moonIcon = `
    <path d="M20.9 13.35A9 9 0 0 1 10.65 3.1
             9 9 0 1 0 20.9 13.35Z"/>
`;

const sunIcon = `
    <circle cx="12" cy="12" r="4"/>
    <path d="M12 2V4 M12 20V22
             M2 12H4 M20 12H22
             M4.93 4.93L6.34 6.34
             M17.66 17.66L19.07 19.07
             M4.93 19.07L6.34 17.66
             M17.66 6.34L19.07 4.93"/>
`;

function applyTheme(theme) {

    const isDark = theme === "dark";

    document.documentElement.classList.toggle(
        "dark-mode",
        isDark
    );

    themeIcon.innerHTML = isDark ? sunIcon : moonIcon;

    themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
    );

    document.querySelector('meta[name="theme-color"]')
        .setAttribute(
            "content",
            isDark ? "#141e18" : "#39734f"
        );

    localStorage.setItem("bible-tracker-theme", theme);

}

const savedTheme = localStorage.getItem("bible-tracker-theme");

const preferredTheme = window.matchMedia(
    "(prefers-color-scheme: dark)"
).matches ? "dark" : "light";

applyTheme(savedTheme || preferredTheme);

themeToggle.addEventListener("click", () => {

    const isDark = document.documentElement
        .classList.contains("dark-mode");

    applyTheme(isDark ? "light" : "dark");

});
