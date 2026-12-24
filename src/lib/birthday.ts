/** Irma's: the 2nd of January */
const BIRTHDAY = { day: 2, month: 1 };

/** Whether it is Irma's birthday where the visitor is. */
export const isBirthday = (now: Date) =>
  now.getDate() === BIRTHDAY.day && now.getMonth() + 1 === BIRTHDAY.month;
