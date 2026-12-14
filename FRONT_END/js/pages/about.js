const form = document.getElementById("contact-form");

const nameInput = document.getElementById("user-name");
const emailInput = document.getElementById("user-email");
const subjectInput = document.getElementById("user-subject");
const messageInput = document.getElementById("user-message");

const nameError = document.getElementById("name-error");
const emailError = document.getElementById("email-error");
const subjectError = document.getElementById("subject-error");
const messageError = document.getElementById("message-error");
const statusEl = document.getElementById("form-status");

const emailPattern = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
const numbersOnlyPattern = /^[\d\s]+$/;

form.addEventListener("submit", function (e) {
  e.preventDefault();

  let isValid = true;

  nameError.textContent = "";
  emailError.textContent = "";
  subjectError.textContent = "";
  messageError.textContent = "";
  statusEl.textContent = "";

  const nameValue = nameInput.value.trim();
  if (nameValue === "") {
    nameError.textContent = "Please enter your name.";
    isValid = false;
  } else if (numbersOnlyPattern.test(nameValue)) {
    nameError.textContent = "Name cannot be numbers only.";
    isValid = false;
  }

  const emailValue = emailInput.value.trim();
  if (emailValue === "") {
    emailError.textContent = "Please enter your email.";
    isValid = false;
  } else if (!emailPattern.test(emailValue)) {
    emailError.textContent = "Please enter a valid email (e.g. name@example.com).";
    isValid = false;
  }

  const subjectValue = subjectInput.value.trim();
  if (subjectValue === "") {
    subjectError.textContent = "Please enter a subject.";
    isValid = false;
  } else if (numbersOnlyPattern.test(subjectValue)) {
    subjectError.textContent = "Subject cannot be numbers only.";
    isValid = false;
  } else if (subjectValue.length < 3) {
    subjectError.textContent = "Subject must be at least 3 characters.";
    isValid = false;
  }

  const messageValue = messageInput.value.trim();
  if (messageValue === "") {
    messageError.textContent = "Please write your message.";
    isValid = false;
  } else if (numbersOnlyPattern.test(messageValue)) {
    messageError.textContent = "Message cannot be numbers only.";
    isValid = false;
  } else if (messageValue.length < 10) {
    messageError.textContent = "Message must be at least 10 characters.";
    isValid = false;
  }

  if (isValid) {
    statusEl.textContent = "Message sent successfully!";
    form.reset();
  }
});

nameInput.addEventListener("input", () => (nameError.textContent = ""));
emailInput.addEventListener("input", () => (emailError.textContent = ""));
subjectInput.addEventListener("input", () => (subjectError.textContent = ""));
messageInput.addEventListener("input", () => (messageError.textContent = ""));
