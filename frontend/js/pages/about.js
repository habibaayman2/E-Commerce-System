// The signed-in user (saved by js/pages/auth.js), or null when signed out.
function sessionUser() {
  for (const name of ["localStorage", "sessionStorage"]) {
    try {
      const user = JSON.parse(window[name].getItem("electra-session"));
      if (user && user.email) return user;
    } catch (e) {
      // Storage blocked or bad data: treat as signed out.
    }
  }
  return null;
}

const form = document.getElementById("contact-form");

if (form) {
  const nameInput = document.getElementById("user-name");
  const emailInput = document.getElementById("user-email");
  const subjectInput = document.getElementById("user-subject");
  const messageInput = document.getElementById("user-message");

  const nameError = document.getElementById("name-error");
  const emailError = document.getElementById("email-error");
  const subjectError = document.getElementById("subject-error");
  const messageError = document.getElementById("message-error");
  const statusEl = document.getElementById("form-status");
  const submitBtn = form.querySelector('[type="submit"]');

  const emailPattern = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
  const numbersOnlyPattern = /^[\d\s]+$/;

  form.addEventListener("submit", async (e) => {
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

    if (!isValid) return;

    try {
      submitBtn.disabled = true;
      statusEl.textContent = "Sending...";

      const response = await fetch((window.API_BASE || "http://localhost:5000/api") + "/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: nameValue,
          email: emailValue,
          subject: subjectValue,
          message: messageValue
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not send your message.");
      }

      statusEl.textContent = "Message sent successfully!";
      form.reset();

    } catch (error) {
      statusEl.textContent = error.message || "Something went wrong. Please try again.";
    } finally {
      submitBtn.disabled = false;
    }
  });

  nameInput.addEventListener("input", () => (nameError.textContent = ""));
  emailInput.addEventListener("input", () => (emailError.textContent = ""));
  subjectInput.addEventListener("input", () => (subjectError.textContent = ""));
  messageInput.addEventListener("input", () => (messageError.textContent = ""));
}

// Website Reviews Form
const reviewForm = document.getElementById("website-review-form");

if (reviewForm) {
  const reviewName = document.getElementById("review-name");
  const reviewEmail = document.getElementById("review-email");
  const reviewComment = document.getElementById("review-comment");
  const reviewStars = document.querySelectorAll(".rating-star");

  const nameError = document.getElementById("review-name-error");
  const emailError = document.getElementById("review-email-error");
  const ratingError = document.getElementById("review-rating-error");
  const commentError = document.getElementById("review-comment-error");
  const reviewStatus = document.getElementById("review-form-status");
  const reviewSubmitBtn = document.getElementById("review-submit-btn");

  let selectedRating = 0;

  reviewStars.forEach((star) => {
    star.addEventListener("click", () => {
      selectedRating = Number(star.dataset.rating);

      reviewStars.forEach((item) => {
        const isSelected = Number(item.dataset.rating) <= selectedRating;
        item.classList.toggle("active", isSelected);
        item.setAttribute("aria-pressed", String(isSelected));
      });

      ratingError.textContent = "";
    });
  });

  reviewForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    nameError.textContent = "";
    emailError.textContent = "";
    ratingError.textContent = "";
    commentError.textContent = "";
    reviewStatus.textContent = "";

    const user = sessionUser();

    if (!user || !user.token) {
      reviewStatus.textContent = "Please sign in before submitting a review.";
      return;
    }

    const name = reviewName.value.trim();
    const email = reviewEmail.value.trim();
    const comment = reviewComment.value.trim();

    let isValid = true;

    if (!name) {
      nameError.textContent = "Please enter your name.";
      isValid = false;
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      emailError.textContent = "Please enter a valid email.";
      isValid = false;
    } else if (sessionUser() && email.toLowerCase() !== sessionUser().email.toLowerCase()) {
      emailError.textContent = "This is not your account email.";
      isValid = false;
    }

    if (selectedRating < 1 || selectedRating > 5) {
      ratingError.textContent = "Please select a rating.";
      isValid = false;
    }

    if (comment.length < 10) {
      commentError.textContent = "Review must be at least 10 characters.";
      isValid = false;
    }

    if (!isValid) return;

    try {
      reviewSubmitBtn.disabled = true;
      reviewSubmitBtn.textContent = "Submitting...";

      const response = await fetch((window.API_BASE || "http://localhost:5000/api") + "/website-reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + user.token
        },
        body: JSON.stringify({
          name,
          email,
          rating: selectedRating,
          comment,
          avatar: sessionUser()?.avatar || ""
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not submit your review.");
      }

      reviewStatus.textContent = "Thank you! Your review was submitted successfully.";
      reviewForm.reset();
      selectedRating = 0;
      reviewStars.forEach((star) => {
        star.classList.remove("active");
        star.setAttribute("aria-pressed", "false");
      });

    } catch (error) {
      reviewStatus.textContent = error.message || "Something went wrong.";
    } finally {
      reviewSubmitBtn.disabled = false;
      reviewSubmitBtn.textContent = "Submit Review";
    }
  });
}