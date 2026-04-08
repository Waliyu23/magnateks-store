import express from 'express';
import { flutterwaveWebhook, paystackWebhook } from '../controllers/webhook.controller';

const router = express.Router();

router.post('/paystack', paystackWebhook);
router.post('/flutterwave', flutterwaveWebhook);

export default router;
