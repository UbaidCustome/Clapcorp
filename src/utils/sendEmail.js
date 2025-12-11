exports.sendEmail = async (to, subject, message) => {
  console.log(`Sending email to ${to}`);
  console.log("Message:", message);
  return true;
};