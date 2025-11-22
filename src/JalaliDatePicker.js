import React, { useState, useRef, useEffect } from "react";
import { FaCalendarAlt, FaTimes } from "react-icons/fa";
import "./JalaliDatePicker.css";

const JalaliDatePicker = ({
  value = "",
  onChange,
  placeholder = "انتخاب تاریخ",
  className = "",
  disabled = false,
  minDate = null,
  maxDate = null,
  showTodayButton = true,
  showClearButton = true,
  outputFormat = "jalali",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(value);
  const [currentJalali, setCurrentJalali] = useState(getCurrentJalaliDate());
  const [viewMode, setViewMode] = useState("calendar");
  const calendarRef = useRef(null);

  function gregorianToJalali(gy, gm, gd) {
    const g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
    let jy = gy - 621;
    let gy2 = gm > 2 ? gy + 1 : gy;
    let days =
      355666 +
      365 * gy +
      Math.floor((gy2 + 3) / 4) -
      Math.floor((gy2 + 99) / 100) +
      Math.floor((gy2 + 399) / 400) +
      gd +
      g_d_m[gm - 1];
    jy = -1595 + 33 * Math.floor(days / 12053);
    days %= 12053;
    jy += 4 * Math.floor(days / 1461);
    days %= 1461;
    if (days > 365) {
      jy += Math.floor((days - 1) / 365);
      days = (days - 1) % 365;
    }
    let jm, jd;
    if (days < 186) {
      jm = 1 + Math.floor(days / 31);
      jd = 1 + (days % 31);
    } else {
      jm = 7 + Math.floor((days - 186) / 30);
      jd = 1 + ((days - 186) % 30);
    }
    return [jy, jm, jd];
  }

  function jalaliToGregorian(jy, jm, jd) {
    jy += 1595;
    let days =
      -355668 +
      365 * jy +
      Math.floor(jy / 33) * 8 +
      Math.floor(((jy % 33) + 3) / 4) +
      jd +
      (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);
    let gy = 400 * Math.floor(days / 146097);
    days %= 146097;
    if (days > 36524) {
      gy += 100 * Math.floor(--days / 36524);
      days %= 36524;
      if (days >= 365) days++;
    }
    gy += 4 * Math.floor(days / 1461);
    days %= 1461;
    if (days > 365) {
      gy += Math.floor((days - 1) / 365);
      days = (days - 1) % 365;
    }
    let gd = days + 1;
    const sal_a = [
      0,
      31,
      (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0 ? 29 : 28,
      31,
      30,
      31,
      30,
      31,
      31,
      30,
      31,
      30,
      31,
    ];
    let gm;
    for (gm = 0; gm < 13; gm++) {
      let v = sal_a[gm];
      if (gd <= v) break;
      gd -= v;
    }
    return [gy, gm, gd];
  }

  function getCurrentJalaliDate() {
    const now = new Date();
    return gregorianToJalali(
      now.getFullYear(),
      now.getMonth() + 1,
      now.getDate()
    );
  }

  const formatDate = (year, month, day) => {
    return `${year}/${month.toString().padStart(2, "0")}/${day
      .toString()
      .padStart(2, "0")}`;
  };

  const parseDate = (dateString) => {
    if (!dateString) return null;
    const parts = dateString.split("/");
    if (parts.length !== 3) return null;
    return {
      year: parseInt(parts[0]),
      month: parseInt(parts[1]),
      day: parseInt(parts[2]),
    };
  };

  const getDaysInJalaliMonth = (year, month) => {
    if (month <= 6) return 31;
    if (month <= 11) return 30;
    const leapYears = [1, 5, 9, 13, 17, 22, 26, 30];
    const remainder = year % 33;
    return leapYears.includes(remainder) ? 30 : 29;
  };

  const getJalaliDayOfWeek = (year, month, day) => {
    const gregorianDate = jalaliToGregorian(year, month, day);
    const date = new Date(
      gregorianDate[0],
      gregorianDate[1] - 1,
      gregorianDate[2]
    );
    const dayOfWeek = date.getDay();
    return (dayOfWeek + 1) % 7;
  };

  const isDateInRange = (year, month, day) => {
    if (!minDate && !maxDate) return true;

    const dateString = formatDate(year, month, day);

    if (minDate) {
      const minDateObj = parseDate(minDate);
      if (!minDateObj) return true;

      if (year < minDateObj.year) return false;
      if (year === minDateObj.year && month < minDateObj.month) return false;
      if (
        year === minDateObj.year &&
        month === minDateObj.month &&
        day < minDateObj.day
      )
        return false;
    }

    if (maxDate) {
      const maxDateObj = parseDate(maxDate);
      if (!maxDateObj) return true;

      if (year > maxDateObj.year) return false;
      if (year === maxDateObj.year && month > maxDateObj.month) return false;
      if (
        year === maxDateObj.year &&
        month === maxDateObj.month &&
        day > maxDateObj.day
      )
        return false;
    }

    return true;
  };

  const generateDays = () => {
    const year = currentJalali[0];
    const month = currentJalali[1];
    const daysInMonth = getDaysInJalaliMonth(year, month);
    const firstDayOfWeek = getJalaliDayOfWeek(year, month, 1);

    const days = [];
    const persianDays = ["ش", "ی", "د", "س", "چ", "پ", "ج"];

    days.push(
      ...persianDays.map((day) => ({
        type: "header",
        label: day,
      }))
    );

    for (let i = 0; i < firstDayOfWeek; i++) {
      days.push({ type: "empty" });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dateString = formatDate(year, month, day);
      const isSelected = selectedDate === dateString;
      const currentJalaliToday = getCurrentJalaliDate();
      const isToday =
        year === currentJalaliToday[0] &&
        month === currentJalaliToday[1] &&
        day === currentJalaliToday[2];
      const is31DayMonth = month <= 6;
      const isDisabled = !isDateInRange(year, month, day);

      days.push({
        type: "day",
        day,
        date: dateString,
        isSelected,
        isToday,
        is31DayMonth,
        isDisabled,
      });
    }

    return days;
  };

  const generateYears = () => {
    const currentYear = getCurrentJalaliDate()[0];
    const years = [];
    for (let year = currentYear - 10; year <= currentYear + 10; year++) {
      years.push(year);
    }
    return years;
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (calendarRef.current && !calendarRef.current.contains(event.target)) {
        setIsOpen(false);
        setViewMode("calendar");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleDateSelect = (date) => {
    let outputDate = date;

    if (outputFormat === "gregorian") {
      const parts = date.split("/");
      if (parts.length === 3) {
        const year = parseInt(parts[0]);
        const month = parseInt(parts[1]);
        const day = parseInt(parts[2]);
        const gregorian = jalaliToGregorian(year, month, day);
        outputDate = `${gregorian[0]}-${gregorian[1]
          .toString()
          .padStart(2, "0")}-${gregorian[2].toString().padStart(2, "0")}`;
      }
    }

    setSelectedDate(date);
    onChange(outputDate);
    setIsOpen(false);
    setViewMode("calendar");
  };

  const handleClear = (e) => {
    e.stopPropagation();
    setSelectedDate("");
    onChange("");
  };

  const handleYearSelect = (year) => {
    setCurrentJalali([year, currentJalali[1], currentJalali[2]]);
    setViewMode("calendar");
  };

  const handleMonthSelect = (month) => {
    setCurrentJalali([currentJalali[0], month, currentJalali[2]]);
    setViewMode("calendar");
  };

  const changeMonth = (increment) => {
    let newYear = currentJalali[0];
    let newMonth = currentJalali[1] + increment;

    if (newMonth > 12) {
      newYear++;
      newMonth = 1;
    } else if (newMonth < 1) {
      newYear--;
      newMonth = 12;
    }

    setCurrentJalali([newYear, newMonth, currentJalali[2]]);
  };

  const persianMonths = [
    "فروردین",
    "اردیبهشت",
    "خرداد",
    "تیر",
    "مرداد",
    "شهریور",
    "مهر",
    "آبان",
    "آذر",
    "دی",
    "بهمن",
    "اسفند",
  ];

  const days = generateDays();
  const years = generateYears();

  return (
    <div className={`jalali-date-picker ${className}`} ref={calendarRef}>
      <div
        className="date-input-container"
        onClick={() => !disabled && setIsOpen(!isOpen)}
      >
        <input
          type="text"
          value={selectedDate}
          placeholder={placeholder}
          readOnly
          disabled={disabled}
          className="date-input"
        />
        <div className="date-icons">
          {selectedDate && showClearButton && (
            <FaTimes className="clear-icon" onClick={handleClear} />
          )}
          <FaCalendarAlt className="calendar-icon" />
        </div>
      </div>

      {isOpen && !disabled && (
        <div className="calendar-popup">
          <div className="calendar-header">
            <div className="current-date-display">
              <div className="month-year-selector">
                <button className="nav-button" onClick={() => changeMonth(-1)}>
                  ‹
                </button>
                <span
                  className={`year-selector ${
                    viewMode === "year" ? "active" : ""
                  }`}
                  onClick={() => setViewMode("year")}
                >
                  {currentJalali[0]}
                </span>
                <span
                  className={`month-selector ${
                    viewMode === "month" ? "active" : ""
                  }`}
                  onClick={() => setViewMode("month")}
                >
                  {persianMonths[currentJalali[1] - 1]}
                </span>
                <button className="nav-button" onClick={() => changeMonth(1)}>
                  ›
                </button>
              </div>
            </div>
          </div>

          {viewMode === "calendar" && (
            <>
              <div className="calendar-grid">
                {days.map((day, index) => (
                  <div
                    key={index}
                    className={`calendar-cell ${
                      day.type === "header"
                        ? "calendar-header-cell"
                        : day.type === "empty"
                        ? "calendar-empty-cell"
                        : `calendar-day-cell ${
                            day.isSelected ? "selected" : ""
                          } ${day.isToday ? "today" : ""} ${
                            day.is31DayMonth ? "month-31" : "month-30"
                          } ${day.isDisabled ? "disabled" : ""}`
                    }`}
                    onClick={() =>
                      day.type === "day" &&
                      !day.isDisabled &&
                      handleDateSelect(day.date)
                    }
                  >
                    {day.type === "header" && day.label}
                    {day.type === "day" && day.day}
                  </div>
                ))}
              </div>

              <div className="calendar-footer">
                {showTodayButton && (
                  <button
                    className="today-button"
                    onClick={() => {
                      const today = getCurrentJalaliDate();
                      setCurrentJalali(today);
                      handleDateSelect(formatDate(...today));
                    }}
                  >
                    امروز
                  </button>
                )}
                <button
                  className="confirm-button"
                  onClick={() => setIsOpen(false)}
                >
                  تایید
                </button>
              </div>
            </>
          )}

          {viewMode === "year" && (
            <>
              <div className="year-month-grid">
                {years.map((year) => (
                  <div
                    key={year}
                    className={`year-cell ${
                      year === currentJalali[0] ? "current-year" : ""
                    }`}
                    onClick={() => handleYearSelect(year)}
                  >
                    {year}
                  </div>
                ))}
              </div>
              <div className="calendar-footer">
                <button
                  className="back-button"
                  onClick={() => setViewMode("calendar")}
                >
                  بازگشت
                </button>
              </div>
            </>
          )}

          {viewMode === "month" && (
            <>
              <div className="year-month-grid">
                {persianMonths.map((month, index) => (
                  <div
                    key={index}
                    className={`month-cell ${
                      index + 1 === currentJalali[1] ? "current-month" : ""
                    }`}
                    onClick={() => handleMonthSelect(index + 1)}
                  >
                    {month}
                  </div>
                ))}
              </div>
              <div className="calendar-footer">
                <button
                  className="back-button"
                  onClick={() => setViewMode("calendar")}
                >
                  بازگشت
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default JalaliDatePicker;
