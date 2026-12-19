
const { DateTime } = require("luxon");

const Order = require("../models/Order");
const Customer = require("../models/Customer");
const Product = require("../models/Product");
const Reservation = require("../models/Reservation");

const TIME_ZONE = "Africa/Cairo";

const getDashboardOverview = async (req, res, next) => {
    try {
        // Start date: first day of the month, five months ago
        const startDate = DateTime.now()
            .setZone(TIME_ZONE)
            .startOf("month")
            .minus({ months: 5 })
            .toJSDate();

        // Generate the last six months
        const months = Array.from({ length: 6 }, (_, index) => {
            const month = DateTime.now()
                .setZone(TIME_ZONE)
                .startOf("month")
                .minus({ months: 5 - index });

            return {
                month: month.toFormat("yyyy-MM"),
                label: month.toFormat("MMM yyyy"),
                revenue: 0,
                orders: 0
            };
        });

        // Run database queries in parallel
        const [
            totalOrders,
            pendingOrders,
            confirmedOrders,
            preparingOrders,
            readyOrders,
            deliveredOrders,
            cancelledOrders,
            totalCustomers,
            totalProducts,
            totalReservations,
            pendingReservations,
            totalRevenue,
            monthlySalesResult,
            topProducts,
            recentOrders
        ] = await Promise.all([

            // Orders statistics
            Order.countDocuments(),

            Order.countDocuments({ status: "Pending" }),

            Order.countDocuments({ status: "Confirmed" }),

            Order.countDocuments({ status: "Preparing" }),

            Order.countDocuments({ status: "Ready" }),

            Order.countDocuments({ status: "Delivered" }),

            Order.countDocuments({ status: "Cancelled" }),

            // Customers and products
            Customer.countDocuments(),

            Product.countDocuments(),

            // Reservations
            Reservation.countDocuments(),

            Reservation.countDocuments({ status: "Pending" }),

            // Revenue from delivered orders
            Order.aggregate([
                { $match: { status: "Delivered" } },
                {
                    $group: {
                        _id: null,
                        total: { $sum: "$totalAmount" }
                    }
                }
            ]),

            // Monthly sales
            Order.aggregate([
                {
                    $match: {
                        status: "Delivered",
                        createdAt: { $gte: startDate }
                    }
                },
                {
                    $group: {
                        _id: {
                            $dateToString: {
                                format: "%Y-%m",
                                date: "$createdAt",
                                timezone: TIME_ZONE
                            }
                        },
                        revenue: { $sum: "$totalAmount" },
                        orders: { $sum: 1 }
                    }
                },
                { $sort: { _id: 1 } }
            ]),

            // Top 5 selling products
            Order.aggregate([
                { $match: { status: "Delivered" } },
                { $unwind: "$items" },
                {
                    $group: {
                        _id: "$items.productId",
                        productName: { $first: "$items.productName" },
                        quantitySold: { $sum: "$items.quantity" },
                        revenue: { $sum: "$items.totalPrice" }
                    }
                },
                { $sort: { quantitySold: -1 } },
                { $limit: 5 }
            ]),

            // Last 5 orders
            Order.find()
                .select(
                    "customerName customerPhone totalAmount status createdAt"
                )
                .sort({ createdAt: -1 })
                .limit(5)
                .lean()
        ]);

        // Add monthly sales results to all six months
        for (const sale of monthlySalesResult) {
            const month = months.find(
                item => item.month === sale._id
            );

            if (month) {
                month.revenue = sale.revenue;
                month.orders = sale.orders;
            }
        }

        const revenue = totalRevenue[0]?.total || 0;

        const averageOrderValue = deliveredOrders > 0
            ? Number((revenue / deliveredOrders).toFixed(2))
            : 0;

        return res.status(200).json({
            isSuccess: true,
            message: "Dashboard data retrieved successfully",

            data: {
                statistics: {
                    totalOrders,
                    pendingOrders,
                    confirmedOrders,
                    preparingOrders,
                    readyOrders,
                    deliveredOrders,
                    cancelledOrders,
                    totalCustomers,
                    totalProducts,
                    totalReservations,
                    pendingReservations,
                    totalRevenue: revenue,
                    averageOrderValue
                },

                monthlySales: months,

                topProducts,

                recentOrders
            }
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getDashboardOverview
};
