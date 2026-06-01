export const auth = "Please log in to continue";
export const serverError = "Oops! something went wrong please try again!";
export const fill = "Please fill all inputs ";
export const cathError = (error, res) => {
    console.log(error);
    res.status(500).json({
        message: serverError,
    });
};
export const shorRes = (res, statusCode, message, data) => {
    res.status(statusCode).json({
        message,
        data,
    });
};
//# sourceMappingURL=messages.js.map