import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

const MAX_REASONABLE_AMOUNT = 5_000_000_000;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ status: 'error', message: 'Method Not Allowed' });
  }

  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return res.status(500).json({ status: 'error', message: 'Payment service is not configured.' });
  }

  const authorization = req.headers.authorization || '';
  const accessToken = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  if (!accessToken) {
    return res.status(401).json({ status: 'error', message: 'Sign in before recording an offer.' });
  }

  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );

  try {
    const { data: authData, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !authData?.user) {
      return res.status(401).json({ status: 'error', message: 'Your session is invalid or expired. Sign in again.' });
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', authData.user.id)
      .single();
    if (profileError || profile?.role !== 'buyer') {
      return res.status(403).json({ status: 'error', message: 'Only buyer accounts can record property offers.' });
    }

    const { propertyId, amount, paymentMethod, phoneNumber } = req.body || {};
    if (!propertyId || amount === undefined || !paymentMethod) {
      return res.status(400).json({ status: 'error', message: 'Missing required offer details.' });
    }

    const validMethods = ['mpesa', 'airtel', 'tigo', 'card', 'bank'];
    if (!validMethods.includes(paymentMethod)) {
      return res.status(400).json({ status: 'error', message: 'Unrecognized preferred payment method.' });
    }

    const clientAmount = Number(amount);
    if (!Number.isFinite(clientAmount) || clientAmount <= 0) {
      return res.status(400).json({ status: 'error', message: 'Invalid offer amount.' });
    }

    const { data: property, error: propertyError } = await supabase
      .from('properties')
      .select('id, price, title')
      .eq('id', propertyId)
      .single();

    if (propertyError || !property) {
      return res.status(404).json({ status: 'error', message: 'Property not found.' });
    }

    const listedPrice = Number(property.price);
    if (!Number.isFinite(listedPrice) || listedPrice <= 0 || Math.abs(clientAmount - listedPrice) > 1) {
      return res.status(400).json({ status: 'error', message: 'Offer amount does not match the current listed price.' });
    }

    if (listedPrice > MAX_REASONABLE_AMOUNT) {
      return res.status(400).json({ status: 'error', message: 'This listing requires manual review before an offer can be recorded.' });
    }

    if (['mpesa', 'airtel', 'tigo'].includes(paymentMethod)) {
      const digits = String(phoneNumber || '').replace(/^\+/, '');
      if (!(/^255\d{9}$/.test(digits) || /^0\d{9}$/.test(digits))) {
        return res.status(400).json({ status: 'error', message: 'Enter a valid Tanzanian mobile number.' });
      }
    }

    const transactionRef = `TL-${propertyId}-${crypto.randomBytes(4).toString('hex')}`.toUpperCase();
    const commissionAmount = listedPrice * 0.02;
    const netToSeller = listedPrice - commissionAmount;

    const { error: dbError } = await supabase.from('payments').insert([{
      property_id: propertyId,
      amount: listedPrice,
      payment_method: paymentMethod,
      phone_number: phoneNumber || null,
      status: 'pending',
      transaction_reference: transactionRef
    }]);

    if (dbError) {
      console.error('Offer record insert failed:', dbError);
      return res.status(500).json({ status: 'error', message: 'Could not record this offer. Please try again.' });
    }

    return res.status(200).json({
      status: 'pending',
      message: 'Offer recorded only. No payment has been processed and no funds have moved.',
      reference: transactionRef,
      methodProcessed: paymentMethod,
      commissionAmount,
      netToSeller
    });
  } catch (error) {
    console.error('Offer recording failed:', error);
    return res.status(500).json({ status: 'error', message: 'Could not record this offer.' });
  }
}
