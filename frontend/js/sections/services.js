const services = [
  {
    icon: "assets/img/icons/Group 64.svg",
    title: "Fast Shipping",
    description: "Express delivery straight to your door with real-time shipment tracking."
  },
  {
    icon: "assets/img/icons/Group 63.svg",
    title: "Official Warranty",
    description: "Every device is covered by an official manufacturer warranty for full peace of mind."
  },
  {
    icon: "assets/img/icons/Group 64.svg",
    title: "Secure Payment",
    description: "Protected checkout with trusted payment methods and flexible installment plans."
  },
  {
    icon: "assets/img/icons/Group 64.svg",
    title: "24/7 Tech Support",
    description: "Round-the-clock technical help for setup, configuration, and troubleshooting."
  },
  {
    icon: "assets/img/icons/Group 66.svg",
    title: "Easy Returns",
    description: "Simple and hassle-free returns and exchanges within the return window."
  },
  {
    icon: "assets/img/icons/Group 56.svg",
    title: "Expert Setup",
    description: "Guided installation and device setup for TVs, audio, and smart home gear."
  },
  {
    icon: "assets/img/icons/Group 65.svg",
    title: "Device Trade-In",
    description: "Trade in eligible used electronics toward instant credit on new purchases."
  },
  {
    icon: "assets/img/icons/Group 64.svg",
    title: "Digital Gift Cards",
    description: "Instant e-gift cards so friends and family can pick their own tech."
  },
  {
    icon: "assets/img/icons/Group 62.svg",
    title: "Price Match",
    description: "Competitive pricing with price matching on qualifying identical items."
  },
  {
    icon: "assets/img/icons/Group 61.svg",
    title: "Order Tracking",
    description: "Clear status updates from order confirmation to final delivery."
  },
  {
    icon: "assets/img/icons/Group 60.svg",
    title: "Bulk & Business",
    description: "Custom quotes and dedicated support for offices, teams, and institutions."
  }
];

function renderServices(items = services) {
  const section = document.getElementById("services");
  if (!section) {
    console.warn("Element #services not found");
    return;
  }

  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const visibleItems = isDark ? items.slice(0, 7) : items;

  const cardsMarkup = visibleItems
    .map(({ icon, darkIcon, title, description, iconSize }) => {
      const iconSrc = isDark && darkIcon ? darkIcon : icon;
      const sizeClass = iconSize === 36 ? "services__icon--36" : "";

      return `
        <article class="services__card">
          <img
            src="${iconSrc}"
            alt="${title}"
            class="services__icon ${sizeClass}"
          />
          <h3 class="services__card-title">${title}</h3>
          <p class="services__card-desc">${description}</p>
        </article>`;
    })
    .join("");

  section.innerHTML = `
    <div class="services__container">
      <div class="services__grid">
        <div class="services__header">
          <span class="services__label">Our Services</span>
          <h2 class="services__title">Experience Quality, Innovation, And Care</h2>
        </div>
        ${cardsMarkup}
      </div>
    </div>`;
}

function initServices() {
  renderServices();

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type === "attributes" && mutation.attributeName === "data-theme") {
        renderServices();
        break;
      }
    }
  });

  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"]
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initServices);
} else {
  initServices();
}