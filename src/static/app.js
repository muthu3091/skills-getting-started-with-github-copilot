document.addEventListener("DOMContentLoaded", () => {
  const historyList = document.getElementById("history-list");
  const yearFilter = document.getElementById("year-filter");
  const searchInput = document.getElementById("history-search");
  const resultCount = document.getElementById("result-count");
  const emptyState = document.getElementById("empty-state");

  const history = [
    {
      date: "2025-11-18",
      year: "2025-26",
      category: "Academic",
      title: "Midyear progress review",
      detail: "Maintaining strong progress across core subjects. Current GPA: 3.8.",
      status: "On track",
    },
    {
      date: "2025-10-04",
      year: "2025-26",
      category: "Activities",
      title: "Joined the Robotics Club",
      detail: "Participating in the school's fall build challenge with the design team.",
      status: "In progress",
    },
    {
      date: "2025-09-02",
      year: "2025-26",
      category: "Attendance",
      title: "Started Grade 11",
      detail: "Returned for the 2025–2026 school year with 96% attendance last year.",
      status: "Recorded",
    },
    {
      date: "2025-05-28",
      year: "2024-25",
      category: "Achievement",
      title: "Science fair finalist",
      detail: "Recognized for a collaborative project on renewable energy storage.",
      status: "Awarded",
    },
    {
      date: "2025-01-16",
      year: "2024-25",
      category: "Academic",
      title: "Completed Algebra II",
      detail: "Earned course credit with a final grade of A−.",
      status: "Completed",
    },
    {
      date: "2024-09-03",
      year: "2024-25",
      category: "Activities",
      title: "Joined the Chess Club",
      detail: "Attended weekly meetings and represented the school at a local meet.",
      status: "Completed",
    },
    {
      date: "2023-09-05",
      year: "2023-24",
      category: "Academic",
      title: "Enrolled at Mergington High School",
      detail: "Started Grade 9 and met with advisor Ms. Rivera to plan the year.",
      status: "Recorded",
    },
  ];

  function formatDate(date) {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(`${date}T00:00:00Z`));
  }

  function renderHistory() {
    const selectedYear = yearFilter.value;
    const query = searchInput.value.trim().toLowerCase();
    const filteredHistory = history.filter((entry) => {
      const matchesYear = selectedYear === "all" || entry.year === selectedYear;
      const searchableText = `${entry.category} ${entry.title} ${entry.detail}`.toLowerCase();
      return matchesYear && searchableText.includes(query);
    });

    historyList.replaceChildren();
    filteredHistory.forEach((entry) => {
      const item = document.createElement("li");
      item.className = "history-item";

      const marker = document.createElement("span");
      marker.className = `timeline-marker marker-${entry.category.toLowerCase()}`;
      marker.setAttribute("aria-hidden", "true");

      const card = document.createElement("article");
      card.className = "entry-card";

      const topLine = document.createElement("div");
      topLine.className = "entry-topline";
      const category = document.createElement("span");
      category.className = `category category-${entry.category.toLowerCase()}`;
      category.textContent = entry.category;
      const date = document.createElement("time");
      date.dateTime = entry.date;
      date.textContent = formatDate(entry.date);
      topLine.append(category, date);

      const title = document.createElement("h3");
      title.textContent = entry.title;
      const detail = document.createElement("p");
      detail.className = "entry-detail";
      detail.textContent = entry.detail;
      const status = document.createElement("span");
      status.className = "entry-status";
      status.textContent = entry.status;

      card.append(topLine, title, detail, status);
      item.append(marker, card);
      historyList.append(item);
    });

    resultCount.textContent = `${filteredHistory.length} ${filteredHistory.length === 1 ? "entry" : "entries"}`;
    emptyState.hidden = filteredHistory.length > 0;
  }

  yearFilter.addEventListener("change", renderHistory);
  searchInput.addEventListener("input", renderHistory);
  renderHistory();
});
