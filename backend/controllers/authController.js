import { sendVerificationEmail, generateCode } from '../utils/mailer.js';

let code;
let accountEmail;

export const sendCode = async (req, res) => {
    const { email } = req.body;
    accountEmail = email;

    code = generateCode();

    try {
        const result = await sendVerificationEmail(email, code);
        res.json(result);
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

export const verifyCode = (req, res) => {
    const { code: userCode, email } = req.body;

    if (Number(userCode) === code) {
        accountEmail = email;
        return res.json({ success: true });
    }

    return res.json({ success: false });
};
