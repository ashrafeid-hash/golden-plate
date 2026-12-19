const Reservation = require('../models/Reservation');
const {findOrCreateCustomer} = require('../services/customer.services');
const { isValidDate, isValidTime, isFutureReservation } = require('../utils/reservation.validation');


const createReservation = async (req, res, next) => {
    try {
        const {
            customerName,
            customerPhone,
            address,
            numberOfGuests,
            dateOnly,
            timeOnly,
            notes,
            latitude,
            longitude
        } = req.body;


        // 1. Check required fields and types
        if (
            typeof customerName !== "string" ||
            typeof customerPhone !== "string" ||
            typeof address !== "string" ||
            !customerName.trim() ||
            !customerPhone.trim() ||
            !address.trim() ||
            numberOfGuests === undefined ||
            !dateOnly ||
            !timeOnly
        ) {
            return res.status(400).json({
                isSuccess: false,
                message: "Please provide all required reservation fields"
            });
        }

        if (
            customerName.trim().length > 100 ||
            customerPhone.trim().length > 20 ||
            address.trim().length > 300
        ) {
            return res.status(400).json({
                isSuccess: false,
                message: "One or more fields exceed the maximum length"
            });
        }

        if (notes !== undefined && (typeof notes !== "string" || notes.trim().length > 500)) {
            return res.status(400).json({
                isSuccess: false,
                message: "Notes must be a string (max 500 characters)"
            });
        }

        if (
            latitude !== undefined &&
            (typeof latitude !== "number" || !Number.isFinite(latitude) || latitude < -90 || latitude > 90)
        ) {
            return res.status(400).json({
                isSuccess: false,
                message: "Invalid latitude"
            });
        }

        if (
            longitude !== undefined &&
            (typeof longitude !== "number" || !Number.isFinite(longitude) || longitude < -180 || longitude > 180)
        ) {
            return res.status(400).json({
                isSuccess: false,
                message: "Invalid longitude"
            });
        }


        // 2. Validate number of guests
        if (
            !Number.isInteger(Number(numberOfGuests)) ||
            Number(numberOfGuests) < 1 ||
            Number(numberOfGuests) > 100
        ) {
            return res.status(400).json({
                isSuccess: false,
                message: "Number of guests must be an integer between 1 and 100"
            });
        }


        // 3. Validate date format and actual date
        if (!isValidDate(dateOnly)) {
            return res.status(400).json({
                isSuccess: false,
                message: "Invalid date. Use YYYY-MM-DD format"
            });
        }


        // 4. Validate time format
        if (!isValidTime(timeOnly)) {
            return res.status(400).json({
                isSuccess: false,
                message: "Invalid time. Use HH:mm:ss format"
            });
        }


        // 5. Prevent past reservations
        if (!isFutureReservation(dateOnly, timeOnly)) {
            return res.status(400).json({
                isSuccess: false,
                message: "Reservation date and time must be in the future"
            });
        }


        // 6. Find or create customer
        const customer = await findOrCreateCustomer(
            customerName,
            customerPhone
        );


        // 7. Create reservation (use submitted name/phone to avoid disclosing existing customer names)
        const reservation = await Reservation.create({
            customerId: customer._id,
            customerName: customerName.trim(),
            customerPhone: customerPhone.trim(),
            address: address.trim(),
            numberOfGuests: Number(numberOfGuests),
            dateOnly,
            timeOnly,
            notes: notes ? notes.trim() : "",
            latitude,
            longitude
        });


        res.status(201).json({
            isSuccess: true,
            data: reservation,
            message: "Reservation created successfully"
        });

    } catch (error) {
        next(error);
    }
};

// UPDATE RESERVATION
const updateReservation = async (req, res, next) => {
    try {
        const {
            address,
            numberOfGuests,
            dateOnly,
            timeOnly,
            notes,
            latitude,
            longitude
        } = req.body;

        // 1. Find existing reservation
        const reservation = await Reservation.findById(req.params.id);

        if (!reservation) {
            return res.status(404).json({
                isSuccess: false,
                message: "Reservation not found"
            });
        }

        // 2. Validate number of guests if provided
        if (numberOfGuests !== undefined) {
            if (
                !Number.isInteger(Number(numberOfGuests)) ||
                Number(numberOfGuests) < 1 ||
                Number(numberOfGuests) > 100
            ) {
                return res.status(400).json({
                    isSuccess: false,
                    message: "Number of guests must be an integer between 1 and 100"
                });
            }
        }

        // 3. Get new date/time or keep existing values
        const newDate = dateOnly ?? reservation.dateOnly;
        const newTime = timeOnly ?? reservation.timeOnly;

        // 4. Validate date
        if (!isValidDate(newDate)) {
            return res.status(400).json({
                isSuccess: false,
                message: "Invalid date. Use YYYY-MM-DD format"
            });
        }

        // 5. Validate time
        if (!isValidTime(newTime)) {
            return res.status(400).json({
                isSuccess: false,
                message: "Invalid time. Use HH:mm:ss format"
            });
        }

        // 6. Validate future date/time when changing the appointment
        const dateTimeChanged =
            dateOnly !== undefined ||
            timeOnly !== undefined;

        if (
            dateTimeChanged &&
            !isFutureReservation(newDate, newTime)
        ) {
            return res.status(400).json({
                isSuccess: false,
                message: "Reservation date and time must be in the future"
            });
        }

        // 7. Update only the supplied fields
        if (address !== undefined) {
            if (typeof address !== "string" || !address.trim() || address.trim().length > 300) {
                return res.status(400).json({
                    isSuccess: false,
                    message: "Address must be non-empty (max 300 characters)"
                });
            }

            reservation.address = address.trim();
        }

        if (numberOfGuests !== undefined) {
            reservation.numberOfGuests = Number(numberOfGuests);
        }

        if (dateOnly !== undefined) {
            reservation.dateOnly = newDate;
        }

        if (timeOnly !== undefined) {
            reservation.timeOnly = newTime;
        }

        if (notes !== undefined) {
            if (typeof notes !== "string" || notes.trim().length > 500) {
                return res.status(400).json({
                    isSuccess: false,
                    message: "Notes must be a string (max 500 characters)"
                });
            }

            reservation.notes = notes.trim();
        }

        if (latitude !== undefined) {
            if (typeof latitude !== "number" || !Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
                return res.status(400).json({
                    isSuccess: false,
                    message: "Invalid latitude"
                });
            }
            reservation.latitude = latitude;
        }

        if (longitude !== undefined) {
            if (typeof longitude !== "number" || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
                return res.status(400).json({
                    isSuccess: false,
                    message: "Invalid longitude"
                });
            }
            reservation.longitude = longitude;
        }

        // 8. Save changes
        await reservation.save();

        res.status(200).json({
            isSuccess: true,
            data: reservation,
            message: "Reservation updated successfully"
        });

    } catch (error) {
        next(error);
    }
};
// GET ALL RESERVATIONS
const getReservations = async (req, res, next) => {
    try {
        const page = Number(req.query.page ?? 1);
        const limit = Number(req.query.limit ?? 10);

        if (
            !Number.isInteger(page) ||
            !Number.isInteger(limit) ||
            page < 1 ||
            limit < 1 ||
            limit > 100
        ) {
            return res.status(400).json({
                isSuccess: false,
                message: "Invalid page or limit"
            });
        }

        const skip = (page - 1) * limit;

        const [reservations, totalReservations] = await Promise.all([
            Reservation.find()
                .populate("customerId", "name phone")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Reservation.countDocuments()
        ]);

        const totalPages = Math.ceil(totalReservations / limit);

        res.status(200).json({
            isSuccess: true,
            data: reservations,
            pagination: {
                currentPage: page,
                limit,
                totalReservations,
                totalPages,
                hasNextPage: page < totalPages,
                hasPreviousPage: page > 1
            },
            message: "Reservations fetched successfully"
        });

    } catch (error) {
        next(error);
    }
};


// GET RESERVATION BY ID
const getReservationById = async (req, res, next) => {
    try {
        const reservation = await Reservation.findById(req.params.id)
            .populate("customerId", "name phone");

        if (!reservation) {
            return res.status(404).json({
                isSuccess: false,
                message: "Reservation not found"
            });
        }

        res.status(200).json({
            isSuccess: true,
            data: reservation,
            message: "Reservation fetched successfully"
        });

    } catch (error) {
        next(error);
    }
};


// UPDATE RESERVATION STATUS
const updateReservationStatus = async (req, res, next) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "Pending",
            "Confirmed",
            "Cancelled"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                isSuccess: false,
                message: "Invalid reservation status"
            });
        }

        const reservation = await Reservation.findByIdAndUpdate(
            req.params.id,
            { status },
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!reservation) {
            return res.status(404).json({
                isSuccess: false,
                message: "Reservation not found"
            });
        }

        res.status(200).json({
            isSuccess: true,
            data: reservation,
            message: "Reservation status updated successfully"
        });

    } catch (error) {
        next(error);
    }
};


// DELETE RESERVATION
const deleteReservation = async (req, res, next) => {
    try {
        const reservation = await Reservation.findByIdAndDelete(
            req.params.id
        );

        if (!reservation) {
            return res.status(404).json({
                isSuccess: false,
                message: "Reservation not found"
            });
        }

        res.status(200).json({
            isSuccess: true,
            message: "Reservation deleted successfully"
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    createReservation,
    getReservations,
    getReservationById,
    updateReservation,
    updateReservationStatus,
    deleteReservation
};