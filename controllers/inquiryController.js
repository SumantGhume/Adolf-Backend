const Inquiry = require('../models/Inquiry');

async function createInquiry(req, res, next) {
  try {
    const { name, company, phone, email, productOfInterest, message } = req.body;

    if (!name || !phone || !message) {
      return res.status(400).json({
        message: 'Name, phone number, and message are required.',
      });
    }

    const inquiry = await Inquiry.create({
      name,
      company: company || '',
      phone,
      email: email || '',
      productOfInterest: productOfInterest || 'General Engineering Inquiry',
      message,
    });

    return res.status(201).json({
      inquiry,
      message: 'Inquiry submitted successfully. Our engineering team will reach out shortly.',
    });
  } catch (error) {
    return next(error);
  }
}

async function getInquiries(_req, res, next) {
  try {
    const inquiries = await Inquiry.find().sort({ createdAt: -1 });
    return res.json({ inquiries });
  } catch (error) {
    return next(error);
  }
}

async function toggleInquiryRead(req, res, next) {
  try {
    const inquiry = await Inquiry.findById(req.params.id);
    if (!inquiry) {
      return res.status(404).json({ message: 'Inquiry not found.' });
    }

    if (typeof req.body.isRead === 'boolean') {
      inquiry.isRead = req.body.isRead;
    } else {
      inquiry.isRead = !inquiry.isRead;
    }

    await inquiry.save();
    return res.json({ inquiry });
  } catch (error) {
    return next(error);
  }
}

async function deleteInquiry(req, res, next) {
  try {
    const inquiry = await Inquiry.findById(req.params.id);
    if (!inquiry) {
      return res.status(404).json({ message: 'Inquiry not found.' });
    }

    await inquiry.deleteOne();
    return res.json({ message: 'Inquiry deleted successfully.' });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createInquiry,
  getInquiries,
  toggleInquiryRead,
  deleteInquiry,
};
