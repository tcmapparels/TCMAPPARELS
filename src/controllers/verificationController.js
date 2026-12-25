const otpService = require("../services/otpService");

exports.sendOTP = async (req, res, next) => {
    try {
        const result = await otpService.sendOTP(
            req.user.id
        );

        return res.status(result.status).json({
            success: result.status === 200,
            message: result.message
        });

    } catch (error) {
        next(error);
    }
};

exports.verifyOTP = async (req, res, next) => {
    try {
        const otp = req.body?.otp;

        if (
            typeof otp !== "string" ||
            !/^\d{6}$/.test(otp)
        ) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid 6-digit OTP"
            });
        }

        const result = await otpService.verifyOTP(
            req.user.id,
            otp
        );

        return res.status(result.status).json({
            success: result.status === 200,
            message: result.message
        });

    } catch (error) {
        next(error);
    }
};