
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

// GET /api/v1/me
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select(
    "name email phone address role createdAt"
  );

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
    });
  }

  res.json({
    success: true,
    user,
  });
});

// PATCH /api/v1/me
const updateMe = asyncHandler(async (req, res) => {
  const { name, phone, address } = req.body;

  const user = await User.findById(req.user._id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
    });
  }

  if (name !== undefined) {
    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid name.",
      });
    }

    user.name = name.trim();
  }

  if (phone !== undefined) {
    user.phone = phone;
  }

  if (address !== undefined) {
    if (
      typeof address !== "object" ||
      address === null ||
      Array.isArray(address)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid address.",
      });
    }

    const allowedAddressFields = [
      "street",
      "city",
      "state",
      "postalCode",
      "country",
    ];

    for (const field of allowedAddressFields) {
      if (address[field] !== undefined) {
        user.address[field] = address[field];
      }
    }
  }

  await user.save();

  res.json({
    success: true,
    message: "Profile updated successfully.",
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      address: user.address,
      role: user.role,
    },
  });
});

module.exports = {
  getMe,
  updateMe,
};
