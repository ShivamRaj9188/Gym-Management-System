const NAME_REGEX = /^(?=.{2,60}$)[A-Za-z]+(?:[ '-][A-Za-z]+)*$/;
const SPECIALIZATION_REGEX = /^(?=.{2,80}$)[A-Za-z]+(?:(?: & |[ '-])[A-Za-z]+)*$/;
const EMAIL_REGEX =
  /^(?=.{6,254}$)[A-Za-z0-9](?:[A-Za-z0-9._%+-]{0,62}[A-Za-z0-9])?@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z]{2,})+$/;
const PHONE_REGEX = /^[6-9][0-9]{9}$/;

const nameError = value => (NAME_REGEX.test(value) ? "" : "Use 2 to 60 letters, with single spaces, hyphens or apostrophes.");
const contactErrors = ({ email, phone }) => ({
  email: EMAIL_REGEX.test(email) ? "" : "Enter a full email address, like name@example.com.",
  phone: PHONE_REGEX.test(phone) ? "" : "Enter a 10-digit number starting with 6, 7, 8 or 9.",
});

/** Each returns { field: message }, with an empty message for a field that is fine. */
export const checkMember = member => ({ name: nameError(member.name), ...contactErrors(member) });
export const checkTrainer = trainer => ({
  name: nameError(trainer.name),
  specialization: SPECIALIZATION_REGEX.test(trainer.specialization) ? "" : "Use letters, like Strength or Yoga & Cardio.",
  ...contactErrors(trainer),
});
export const checkPlan = plan => ({
  name: nameError(plan.name),
  durationMonths: Number.isInteger(plan.durationMonths) && plan.durationMonths >= 1 && plan.durationMonths <= 60 ? "" : "Use 1 to 60 months.",
  price: plan.price >= 1000 ? "" : "Use ₹1,000 or more.",
});

export const hasErrors = errors => Object.values(errors).some(Boolean);
