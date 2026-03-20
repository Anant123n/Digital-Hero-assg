const Charity = require('../models/charityModel');

const getAllCharities = async (req, res) => {
  try {
    const { search, category } = req.query;
    let filter = { active: true };
    if (search) filter.name = { $regex: search, $options: 'i' };
    if (category) filter.category = category;

    const charities = await Charity.find(filter).sort({ name: 1 });
    res.json({ success: true, charities });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const createCharity = async (req, res) => {
  try {
    const { name, description, website, logoUrl, category } = req.body;
    const charity = await Charity.create({ name, description, website, logoUrl, category });
    res.status(201).json({ success: true, message: 'Charity created', charity });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const updateCharity = async (req, res) => {
  try {
    const { id } = req.params;
    const charity = await Charity.findByIdAndUpdate(id, req.body, { new: true });
    res.json({ success: true, charity });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const deleteCharity = async (req, res) => {
  try {
    const { id } = req.params;
    await Charity.findByIdAndUpdate(id, { active: false });
    res.json({ success: true, message: 'Charity deactivated' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getAllCharities, createCharity, updateCharity, deleteCharity };
