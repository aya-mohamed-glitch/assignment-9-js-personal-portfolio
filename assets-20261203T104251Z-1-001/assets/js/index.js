// ! Variables
let sections = document.querySelectorAll("section");
let navLinks = document.querySelectorAll("nav a");
let current;
let settingToggle = document.getElementById("settings-toggle");
let settingsMenu = document.getElementById("settings-sidebar");
let closeSettings = document.getElementById("close-settings");
let fontOptions = document.querySelectorAll(".font-option");
let fontClasses = ["font-alexandria", "font-tajawal", "font-cairo"];
let colorsGrid = document.getElementById("theme-colors-grid");
let rootElement = document.documentElement;
const appearanceSettings = document.getElementById("appearance-settings");
const fontStorageKey = appearanceSettings.dataset.fontStorageKey;
const themeStorageKey = appearanceSettings.dataset.themeStorageKey;
const themes = JSON.parse(appearanceSettings.textContent);
let resetButton = document.getElementById("reset-settings");
let scrollToTop = document.getElementById("scroll-to-top");
let filterButtons = document.querySelectorAll(".portfolio-filter");
let portfolioItems = document.querySelectorAll(".portfolio-item");
let filterTimer;
let activeClasses = ["bg-linear-to-r", "from-primary", "to-secondary", "text-white"];
let inactiveClasses = [
  "bg-white", "dark:bg-slate-800",
  "text-slate-600", "dark:text-slate-300",
  "hover:bg-slate-100", "dark:hover:bg-slate-700",
  "border", "border-slate-300", "dark:border-slate-700",
];
let testimonialsCarousel = document.getElementById("testimonials-carousel");
let testimonialCards = document.querySelectorAll(".testimonial-card");
let nextTestimonial = document.getElementById("next-testimonial");
let prevTestimonial = document.getElementById("prev-testimonial");
let carouselIndicators = document.querySelectorAll(".carousel-indicator");
let currentIndex = 0;
let selectWrappers = document.querySelectorAll(".custom-select-wrapper");

// ! Events
window.addEventListener("scroll", function () {
    current = "";
    sections.forEach((section) => {
        let sectionTop = section.offsetTop;
        if (window.scrollY >= sectionTop - 150) {
            current = section.getAttribute("id");
        }
    });
   navLinks.forEach((link) => {
    link.classList.remove("active");
    if (link.getAttribute("href") === "#" + current) {
        link.classList.add("active");
    }
});
});
settingToggle.addEventListener("click", function () {
   settingsMenu.classList.remove("translate-x-full");
   settingToggle.setAttribute("aria-expanded", "true");
settingsMenu.setAttribute("aria-hidden", "false");
});
closeSettings.addEventListener("click", closeSettingsMenu);
fontOptions.forEach(function (option) {
  option.addEventListener("click", function () {
    changeFont(option.dataset.font);
  });
});
themes.forEach(function (theme, index) {
  let button = document.createElement("button");
  button.type = "button";
  button.className =
    "theme-color-btn w-12 h-12 rounded-full border-2 border-white shadow-md transition-all hover:scale-110 ring-offset-white dark:ring-offset-slate-900";
  button.style.backgroundColor = theme.primary;
  button.setAttribute("aria-label", theme.name);

  button.addEventListener("click", function () {
    changeTheme(index);
  });

  colorsGrid.appendChild(button);
});
resetButton.addEventListener("click", function () {
  changeFont("tajawal"); // الخط الافتراضي
  changeTheme(0);        // أول ثيم (البنفسجي)
  closeSettingsMenu();   // اقفل اللوحة
});
window.addEventListener("scroll", function () {
  if (window.scrollY > 300) {
    scrollToTop.classList.remove("opacity-0", "invisible");
    scrollToTop.classList.add("opacity-100", "visible");
  } else {
     scrollToTop.classList.add("opacity-0", "invisible");
    scrollToTop.classList.remove("opacity-100", "visible");
  }
});
scrollToTop.addEventListener("click", function () {
  window.scrollTo({ top: 0, behavior: "smooth" });
});
filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    setActiveButton(button);
    filterProjects(button.dataset.filter);
  });
});
filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    setActiveButton(button);
    filterProjects(button.dataset.filter);
  });
});
nextTestimonial.addEventListener("click", function () {
  goToSlide(currentIndex + 1);
});
prevTestimonial.addEventListener("click", function () {
  goToSlide(currentIndex - 1);
});
carouselIndicators.forEach(function (dot) {
  dot.addEventListener("click", function () {
    goToSlide(Number(dot.dataset.index));
  });
});
// لو الشاشة اتغير حجمها، اضبط المكان
window.addEventListener("resize", function () {
  goToSlide(Math.min(currentIndex, getMaxIndex()));
});
updateCarousel();
selectWrappers.forEach(function (wrapper) {
  let select = wrapper.querySelector(".custom-select");
  let options = wrapper.querySelector(".custom-options");
  let selectedText = wrapper.querySelector(".selected-text");
  let items = wrapper.querySelectorAll(".custom-option");
  // فتح وقفل القايمة
  select.addEventListener("click", function () {
    let isOpen = !options.classList.contains("hidden");
    closeAllSelects(); // اقفل أي قايمة تانية الأول
    if (!isOpen) {
      openSelect(wrapper);
    }
  });
  // الكيبورد: Enter أو Space يفتحوا
  select.addEventListener("keydown", function (event) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      select.click();
    }
  });
  // اختيار عنصر
  items.forEach(function (item) {
    item.addEventListener("click", function () {
      selectedText.textContent = item.dataset.value;
      select.dataset.value = item.dataset.value; // نحفظ القيمة
      selectedText.classList.remove("text-slate-500", "dark:text-slate-400");
      closeSelect(wrapper);
    });
  });
});
// دوسة برّه القايمة تقفلها
document.addEventListener("click", function (event) {
  if (!event.target.closest(".custom-select-wrapper")) {
    closeAllSelects();
  }
});
// Escape يقفلها
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    closeAllSelects();
  }
});

// ! Functions
function changeFont(fontName) {
  rootElement.classList.remove(...fontClasses);
  rootElement.classList.add("font-" + fontName);
  // 3) حدّث شكل الأزرار (علامة الصح)
  fontOptions.forEach(function (option) {
    let isSelected = option.dataset.font === fontName;
    option.classList.toggle("active", isSelected);
    option.setAttribute("aria-checked", String(isSelected));
  });
  saveSetting(fontStorageKey, fontName);
}
function changeTheme(index) {
  let theme = themes[index];
  // 1) غيّر قيمة المتغيرات
  rootElement.style.setProperty("--color-primary", theme.primary);
  rootElement.style.setProperty("--color-secondary", theme.secondary);
  rootElement.style.setProperty("--color-accent", theme.accent);
  // 2) ضيّف حلقة حوالين الدايرة المختارة
  let colorButtons = document.querySelectorAll(".theme-color-btn");
  colorButtons.forEach(function (button, i) {
    let isSelected = i === index;
    button.classList.toggle("ring-2", isSelected);
    button.classList.toggle("ring-offset-2", isSelected);
    button.classList.toggle("ring-primary", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });
  saveSetting(themeStorageKey, String(index));
}
function saveSetting(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    console.error(`Unable to save the setting "${key}" to local storage.`, error);
  }
}
function loadSetting(key) {
  try {
    return localStorage.getItem(key);
  } catch (error) {
    console.error(`Unable to load the setting "${key}" from local storage.`, error);
    return null;
  }
}
function closeSettingsMenu() {
  settingsMenu.classList.add("translate-x-full");
  settingToggle.setAttribute("aria-expanded", "false");
  settingsMenu.setAttribute("aria-hidden", "true");
}
function setActiveButton(clickedButton) {
  filterButtons.forEach(function (button) {
    if (button === clickedButton) {
      button.classList.remove(...inactiveClasses);
      button.classList.add(...activeClasses);
      button.setAttribute("aria-pressed", "true");
    } else {
      button.classList.remove(...activeClasses);
      button.classList.add(...inactiveClasses);
      button.setAttribute("aria-pressed", "false");
    }
  });
}
function filterProjects(category) {
  clearTimeout(filterTimer);
  // 1) كل الكروت تختفي بنعومة
  portfolioItems.forEach(function (item) {
    item.style.opacity = "0";
    item.style.transform = "scale(0.9)";
  });
  // 2) بعد ما الاختفاء يخلص (300ms) نبدّل الكروت
  filterTimer = setTimeout(function () {
    portfolioItems.forEach(function (item) {
      let matches = category === "all" || item.dataset.category === category;

      item.classList.toggle("hidden", !matches);
      void item.offsetWidth; // يخلي المتصفح يرسم الحالة دي قبل الأنيميشن

      if (matches) {
        item.style.opacity = "1";
        item.style.transform = "scale(1)";
        item.style.borderColor = "#fff";
        item.style.boxShadow = "0 0 25px var(--color-primary)";
      }
    });

    // 3) بعد شوية نشيل التوهج والحدود البيضا
    filterTimer = setTimeout(function () {
      portfolioItems.forEach(function (item) {
        item.style.borderColor = "";
        item.style.boxShadow = "";
      });
    }, 700);
  }, 300);
}
function getMaxIndex() {
  let cardWidth = testimonialCards[0].offsetWidth;
  let visibleCards = Math.round(testimonialsCarousel.offsetWidth / cardWidth);
  return testimonialCards.length - visibleCards;
}
function updateCarousel() {
  let cardWidth = testimonialCards[0].offsetWidth;
  // الصفحة RTL فبنحرك الشريط بقيمة موجبة
  testimonialsCarousel.style.transform =
    "translateX(" + currentIndex * cardWidth + "px)";
  // حدّث النقط اللي تحت
  carouselIndicators.forEach(function (dot, i) {
    let isActive = i === currentIndex;
    dot.classList.toggle("bg-accent", isActive);
    dot.classList.toggle("bg-slate-400", !isActive);
    dot.classList.toggle("dark:bg-slate-600", !isActive);
    dot.setAttribute("aria-selected", String(isActive));
  });
}
function goToSlide(index) {
  let maxIndex = getMaxIndex();
  if (index > maxIndex) {
    currentIndex = 0;          // وصلنا للآخر؟ ارجع للأول
  } else if (index < 0) {
    currentIndex = maxIndex;   // قبل الأول؟ روح للآخر
  } else {
    currentIndex = index;
  }
  updateCarousel();
}
function openSelect(wrapper) {
  wrapper.querySelector(".custom-options").classList.remove("hidden");
  wrapper.querySelector(".custom-select").setAttribute("aria-expanded", "true");
  wrapper.querySelector("i").style.transform = "rotate(180deg)"; // السهم يلف
}
function closeSelect(wrapper) {
  wrapper.querySelector(".custom-options").classList.add("hidden");
  wrapper.querySelector(".custom-select").setAttribute("aria-expanded", "false");
  wrapper.querySelector("i").style.transform = "";
}
function closeAllSelects() {
  selectWrappers.forEach(function (wrapper) {
    closeSelect(wrapper);
  });
}
// ! default
const savedFont = loadSetting(fontStorageKey);
const selectedFont = fontClasses.includes("font-" + savedFont)
  ? savedFont
  : "tajawal";
const savedThemeIndex = Number(loadSetting(themeStorageKey));
const selectedThemeIndex =
  Number.isInteger(savedThemeIndex) &&
  savedThemeIndex >= 0 &&
  savedThemeIndex < themes.length
    ? savedThemeIndex
    : 0;

changeTheme(selectedThemeIndex);
changeFont(selectedFont);

// ! Dark Mode Toggle
const themeToggleButton = document.getElementById("theme-toggle-button");

if (themeToggleButton) {
  const root = document.documentElement;

  themeToggleButton.setAttribute(
    "aria-pressed",
    String(root.classList.contains("dark")),
  );
  themeToggleButton.addEventListener("click", () => {
    const darkModeEnabled = root.classList.toggle("dark");
    themeToggleButton.setAttribute("aria-pressed", String(darkModeEnabled));
  });
}

const mobileMenuButton = document.getElementById("mobile-menu-button");
const mobileMenuIcon = document.getElementById("mobile-menu-icon");
const navigation = document.getElementById("primary-navigation");

if (mobileMenuButton && mobileMenuIcon && navigation) {
  const closeMobileMenu = () => {
    navigation.classList.remove("active");
    mobileMenuButton.setAttribute("aria-expanded", "false");
    mobileMenuButton.setAttribute("aria-label", "فتح قائمة التنقل");
    mobileMenuIcon.classList.remove("fa-xmark");
    mobileMenuIcon.classList.add("fa-bars");
  };

  mobileMenuButton.addEventListener("click", () => {
    const menuIsOpen = navigation.classList.toggle("active");
    mobileMenuButton.setAttribute("aria-expanded", String(menuIsOpen));
    mobileMenuButton.setAttribute(
      "aria-label",
      menuIsOpen ? "إغلاق قائمة التنقل" : "فتح قائمة التنقل",
    );
    mobileMenuIcon.classList.toggle("fa-bars", !menuIsOpen);
    mobileMenuIcon.classList.toggle("fa-xmark", menuIsOpen);
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMobileMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMobileMenu();
    }
  });
}
