"use strict";

const cairoCalendarDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit",
});

function cairoDay(date) {
  const parts = Object.fromEntries(cairoCalendarDate.formatToParts(date).map(({ type, value }) => [type, value]));
  return Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day)) / 86400000;
}

function examTimeline(exams, session, currentTime = new Date()) {
  const today = cairoDay(currentTime);
  return exams.map(exam => {
    const [start, end] = exam.sessions[session - 1].map(value => new Date(value));
    const days = cairoDay(start) - today;
    const status = currentTime >= end ? "finished" : currentTime >= start ? "active" : days === 0 ? "today" : "upcoming";
    return { exam, start, end, days, status };
  }).sort((first, second) => first.start - second.start);
}

if (typeof module !== "undefined") module.exports = { examTimeline };
