function Slider(container, config = {}) {
  this.container = container;
  this.config = {
    autoplay: config.autoplay !== undefined ? config.autoplay : true,
    autoplayDelay: config.autoplayDelay || 3000,
    showDots: config.showDots !== undefined ? config.showDots : true,
    showNavButtons:
      config.showNavButtons !== undefined ? config.showNavButtons : true,
    showPlayPause:
      config.showPlayPause !== undefined ? config.showPlayPause : true,
    loop: config.loop !== undefined ? config.loop : true,
    keyboard: config.keyboard !== undefined ? config.keyboard : true,
  };

  this.currentIndex = 0;
  this.isPlaying = this.config.autoplay;
  this.intervalId = null;

  this.wrapper = container.querySelector(".slider-wrapper");
  this.slidesContainer = container.querySelector(".slides");
  this.slides = this.slidesContainer.querySelectorAll(".slide");
  this.slidesCount = this.slides.length;

  this.init();
}

Slider.prototype.init = function () {
  this.createControls();
  this.attachEventListeners();
  if (this.config.autoplay) {
    this.startAutoplay();
  }
};

Slider.prototype.createControls = function () {
  if (this.config.showNavButtons) {
    this.prevBtn = this.createButton("nav-btn prev-btn", "‹");
    this.nextBtn = this.createButton("nav-btn next-btn", "›");
    this.wrapper.appendChild(this.prevBtn);
    this.wrapper.appendChild(this.nextBtn);
  }

  this.controlsContainer = document.createElement("div");
  this.controlsContainer.className = "controls";

  if (this.config.showDots) {
    this.dotsContainer = document.createElement("div");
    this.dotsContainer.className = "dots";
    this.createDots();
    this.controlsContainer.appendChild(this.dotsContainer);
  }

  if (this.config.showPlayPause) {
    this.playPauseBtn = this.createButton("play-pause-btn", "⏸ Пауза");
    this.controlsContainer.appendChild(this.playPauseBtn);
  }

  this.container.appendChild(this.controlsContainer);
};

Slider.prototype.createButton = function (className, text) {
  const button = document.createElement("button");
  button.className = className;
  button.textContent = text;
  return button;
};

Slider.prototype.createDots = function () {
  for (let i = 0; i < this.slidesCount; i++) {
    const dot = document.createElement("button");
    dot.className = "dot";
    if (i === 0) dot.classList.add("active");
    dot.dataset.index = i;
    this.dotsContainer.appendChild(dot);
  }
};

Slider.prototype.attachEventListeners = function () {
  const self = this;

  if (this.prevBtn) {
    this.prevBtn.addEventListener("click", function () {
      self.prev();
    });
  }

  if (this.nextBtn) {
    this.nextBtn.addEventListener("click", function () {
      self.next();
    });
  }

  if (this.playPauseBtn) {
    this.playPauseBtn.addEventListener("click", function () {
      self.toggleAutoplay();
    });
  }

  if (this.dotsContainer) {
    this.dotsContainer.addEventListener("click", function (e) {
      if (e.target.classList.contains("dot")) {
        const index = parseInt(e.target.dataset.index);
        self.goTo(index);
      }
    });
  }

  if (this.config.keyboard) {
    document.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") self.prev();
      if (e.key === "ArrowRight") self.next();
    });
  }
};

Slider.prototype.goTo = function (index) {
  if (this.config.loop) {
    this.currentIndex = (index + this.slidesCount) % this.slidesCount;
  } else {
    this.currentIndex = Math.max(0, Math.min(index, this.slidesCount - 1));
  }
  this.updateSlidePosition();
  this.updateDots();
};

Slider.prototype.next = function () {
  this.goTo(this.currentIndex + 1);
};

Slider.prototype.prev = function () {
  this.goTo(this.currentIndex - 1);
};

Slider.prototype.updateSlidePosition = function () {
  const translateX = -this.currentIndex * 100;
  this.slidesContainer.style.transform = `translateX(${translateX}%)`;
};

Slider.prototype.updateDots = function () {
  if (!this.dotsContainer) return;
  const dots = this.dotsContainer.querySelectorAll(".dot");
  dots.forEach(
    function (dot, index) {
      dot.classList.toggle("active", index === this.currentIndex);
    }.bind(this)
  );
};

Slider.prototype.startAutoplay = function () {
  if (this.intervalId) return;
  this.isPlaying = true;
  const self = this;
  this.intervalId = setInterval(function () {
    self.next();
  }, this.config.autoplayDelay);
  if (this.playPauseBtn) {
    this.playPauseBtn.textContent = "⏸ Пауза";
  }
};

Slider.prototype.stopAutoplay = function () {
  if (this.intervalId) {
    clearInterval(this.intervalId);
    this.intervalId = null;
  }
  this.isPlaying = false;
  if (this.playPauseBtn) {
    this.playPauseBtn.textContent = "▶ Старт";
  }
};

Slider.prototype.toggleAutoplay = function () {
  if (this.isPlaying) {
    this.stopAutoplay();
  } else {
    this.startAutoplay();
  }
};

function TouchSlider(container, config) {
  Slider.call(this, container, config);

  this.isDragging = false;
  this.startPos = 0;
  this.currentTranslate = 0;
  this.prevTranslate = 0;

  this.initTouchEvents();
}

TouchSlider.prototype = Object.create(Slider.prototype);
TouchSlider.prototype.constructor = TouchSlider;

TouchSlider.prototype.initTouchEvents = function () {
  const self = this;

  this.slidesContainer.addEventListener("touchstart", function (e) {
    self.touchStart(e);
  });

  this.slidesContainer.addEventListener("touchmove", function (e) {
    self.touchMove(e);
  });

  this.slidesContainer.addEventListener("touchend", function () {
    self.touchEnd();
  });

  this.slidesContainer.addEventListener("mousedown", function (e) {
    self.touchStart(e);
  });

  this.slidesContainer.addEventListener("mousemove", function (e) {
    self.touchMove(e);
  });

  this.slidesContainer.addEventListener("mouseup", function () {
    self.touchEnd();
  });

  this.slidesContainer.addEventListener("mouseleave", function () {
    if (self.isDragging) self.touchEnd();
  });

  this.slidesContainer.addEventListener("dragstart", function (e) {
    e.preventDefault();
  });
};

TouchSlider.prototype.getPositionX = function (e) {
  return e.type.includes("mouse") ? e.pageX : e.touches[0].clientX;
};

TouchSlider.prototype.touchStart = function (e) {
  this.isDragging = true;
  this.startPos = this.getPositionX(e);
  this.slidesContainer.style.transition = "none";
  this.slidesContainer.style.cursor = "grabbing";
};

TouchSlider.prototype.touchMove = function (e) {
  if (!this.isDragging) return;
  const currentPosition = this.getPositionX(e);
  this.currentTranslate = this.prevTranslate + currentPosition - this.startPos;
  const percentage =
    (this.currentTranslate / this.slidesContainer.offsetWidth) * 100;
  const baseTranslate = -this.currentIndex * 100;
  this.slidesContainer.style.transform = `translateX(${
    baseTranslate + percentage
  }%)`;
};

TouchSlider.prototype.touchEnd = function () {
  if (!this.isDragging) return;
  this.isDragging = false;
  this.slidesContainer.style.transition =
    "transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)";
  this.slidesContainer.style.cursor = "grab";

  const movedBy = this.currentTranslate - this.prevTranslate;
  const threshold = 50;

  if (movedBy < -threshold && this.currentIndex < this.slidesCount - 1) {
    this.next();
  } else if (movedBy > threshold && this.currentIndex > 0) {
    this.prev();
  } else {
    this.updateSlidePosition();
  }

  this.prevTranslate = 0;
  this.currentTranslate = 0;
};

document.addEventListener("DOMContentLoaded", function () {
  const sliderContainer = document.getElementById("slider1");

  const slider = new TouchSlider(sliderContainer, {
    autoplay: true,
    autoplayDelay: 3000,
    showDots: true,
    showNavButtons: true,
    showPlayPause: true,
    loop: true,
    keyboard: true,
  });
});
