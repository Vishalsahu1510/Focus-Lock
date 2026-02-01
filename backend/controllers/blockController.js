import User from '../models/User.js';
import { sendVerificationEmail, generateCode } from '../utils/mailer.js';

let code2;

export const blockSites = async (req, res) => {
    const { list, uuid, email } = req.body;

    let websites = list.map(block => ({
        url: block.url,
        duration: block.duration,
        currentLeft: block.duration,
        block: false
    }));

    const user = await User.findOne({ uuid });

    if (user) {
        await User.updateOne(
            { uuid },
            {
                $set: {
                    accemail: email,
                    blockedSites: websites
                }
            }
        );
    } else {
        const newUser = new User({
            uuid,
            accemail: email,
            blockedSites: websites
        });
        await newUser.save();
    }

    res.json({ success: true, message: 'Sites blocked successfully' });
};

export const getCodeForUnblock = async (req, res) => {
    const { uuid } = req.body;

    const user = await User.findOne({ uuid });

    if (user) {
        const email = user.accemail;
        code2 = generateCode();

        try {
            const result = await sendVerificationEmail(email, code2);
            res.json(result);
        } catch (error) {
            res.status(500).json({ success: false, error: error.message });
        }
    } else {
        res.json({ success: false, message: "User not verified" });
    }
};

export const verifyUnblockCode = async (req, res) => {
    const { domain, codex, uuid } = req.body;

    const user = await User.findOne({ uuid });

    if (!user) {
        return res.json({ success: false, message: 'User not found' });
    }

    if (Number(codex) !== code2) {
        return res.json({ success: false, message: 'Invalid code' });
    }

    const blockedSites = user.blockedSites;
    blockedSites.forEach((block) => {
        if (domain === block.url || domain.endsWith("." + block.url)) {
            block.block = false;
            block.currentLeft = block.duration;
        }
    });

    await User.updateOne({ uuid }, { blockedSites });

    return res.json({ success: true, message: 'Limit refreshed!' });
};

export const getBlockedSites = async (req, res) => {
    const { uuid, domain } = req.body;

    const user = await User.findOne({ uuid });

    if (!user) {
        return res.json({ success: false, message: "No such user exists" });
    }

    let blockedSites = user.blockedSites;

    blockedSites.forEach((block) => {
        if (block.url === domain || domain.endsWith("." + block.url)) {
            block.currentLeft -= 10;
            if (block.currentLeft <= 0) {
                block.block = true;
            }
        }
    });

    await User.findOneAndUpdate(
        { uuid },
        { $set: { blockedSites } }
    );

    return res.json(blockedSites);
};
