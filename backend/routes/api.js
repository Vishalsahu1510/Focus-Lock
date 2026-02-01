import express from 'express';
import { sendCode, verifyCode } from '../controllers/authController.js';
import {
    blockSites,
    getCodeForUnblock,
    verifyUnblockCode,
    getBlockedSites
} from '../controllers/blockController.js';

const router = express.Router();

// Authentication routes
router.post('/code', sendCode);
router.post('/verify', verifyCode);

// Block management routes
router.post('/block', blockSites);
router.post('/getCode', getCodeForUnblock);
router.post('/verifyCode', verifyUnblockCode);
router.post('/getBlockedSites', getBlockedSites);

export default router;
