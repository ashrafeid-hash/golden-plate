const { DateTime } = require("luxon");

const TIME_ZONE = "Africa/Cairo";

// Validate date format and actual calendar date
const isValidDate = (dateOnly) => {
    if (typeof dateOnly !== "string") {
        return false;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOnly)) {
        return false;
    }

    const date = DateTime.fromFormat(
        dateOnly,
        "yyyy-MM-dd",
        { zone: TIME_ZONE }
    );

    return (
        date.isValid &&
        date.toFormat("yyyy-MM-dd") === dateOnly
    );
};


// Validate time format and actual time
const isValidTime = (timeOnly) => {
    if (typeof timeOnly !== "string") {
        return false;
    }

    if (!/^(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(timeOnly)) {
        return false;
    }

    const time = DateTime.fromFormat(
        timeOnly,
        "HH:mm:ss",
        { zone: TIME_ZONE }
    );

    return (
        time.isValid &&
        time.toFormat("HH:mm:ss") === timeOnly
    );
};


// Check if reservation is in the future in Cairo timezone
const isFutureReservation = (dateOnly, timeOnly) => {
    const reservationDateTime = DateTime.fromFormat(
        `${dateOnly} ${timeOnly}`,
        "yyyy-MM-dd HH:mm:ss",
        { zone: TIME_ZONE }
    );

    if (!reservationDateTime.isValid) {
        return false;
    }

    // Reject a time normalized by Luxon, such as a nonexistent
    // local time during a daylight-saving transition.
    if (
        reservationDateTime.toFormat("yyyy-MM-dd HH:mm:ss") !==
        `${dateOnly} ${timeOnly}`
    ) {
        return false;
    }

    return reservationDateTime.toMillis() > DateTime.now().toMillis();
};


module.exports = {
    isValidDate,
    isValidTime,
    isFutureReservation
};