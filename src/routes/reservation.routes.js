const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/auth.middleware');
const validateObjectId = require('../middlewares/objectId.middleware');
const { publicWriteLimiter } = require('../middlewares/rateLimit.middleware');
const {  createReservation,
    getReservations,
    getReservationById,
    updateReservation,
    updateReservationStatus,
    deleteReservation } = require('../controllers/reservation.controller');

    router.post('/', publicWriteLimiter, createReservation);
    router.get('/', authMiddleware, getReservations);
    router.get('/:id', authMiddleware, validateObjectId("id"), getReservationById);
    router.put('/:id', authMiddleware, validateObjectId("id"), updateReservation);
    router.patch('/:id/status', authMiddleware, validateObjectId("id"), updateReservationStatus);
    router.delete('/:id', authMiddleware, validateObjectId("id"), deleteReservation);

    module.exports = router;