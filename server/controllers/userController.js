exports.getProfile = async (req, res) => {

  res.status(200).json({
    message: "Protected Route",
    userId: req.user.id
  });

};
