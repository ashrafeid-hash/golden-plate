
const crypto = require("crypto");

const verifyPaymobHmac = (obj, receivedHmac) => {

    const secret = process.env.PAYMOB_HMAC_SECRET;

    if (!secret || !obj || typeof obj !== "object") {
        return false;
    }

    if (
        typeof receivedHmac !== "string" ||
        !/^[a-f0-9]{128}$/i.test(receivedHmac)
    ) {
        return false;
    }

    // Paymob requires this exact field order
    const fields = [
        obj.amount_cents,
        obj.created_at,
        obj.currency,
        obj.error_occured,
        obj.has_parent_transaction,
        obj.id,
        obj.integration_id,
        obj.is_3d_secure,
        obj.is_auth,
        obj.is_capture,
        obj.is_refunded,
        obj.is_standalone_payment,
        obj.is_voided,
        obj.order?.id,
        obj.owner,
        obj.pending,
        obj.source_data?.pan,
        obj.source_data?.sub_type,
        obj.source_data?.type,
        obj.success
    ];

    // Do not silently convert missing fields
    // into empty strings.
    if (fields.some(value => value === undefined || value === null)) {
        return false;
    }

    const concatenatedData = fields
        .map(value => String(value))
        .join("");

    const calculatedHmac = crypto
        .createHmac("sha512", secret)
        .update(concatenatedData)
        .digest("hex");

    const receivedBuffer = Buffer.from(receivedHmac, "hex");
    const calculatedBuffer = Buffer.from(calculatedHmac, "hex");

    return crypto.timingSafeEqual(
        calculatedBuffer,
        receivedBuffer
    );
};

module.exports = verifyPaymobHmac;
